const { pool } = require('../config/db');
const { logActivity } = require('../utils/logger');
const { broadcastMessage, sendCustomNotification } = require('../utils/telegramBot');

// ... (fetch helper functions omitted for brevity, I will match imports lines)

// ...

exports.sendBroadcast = async (req, res) => {
    try {
        const { message, type, target_role } = req.body;
        if (!message) return res.status(400).json({ success: false, message: 'Message is required' });

        // Save to DB
        await pool.query('INSERT INTO broadcasts (message, type, target_role) VALUES (?, ?, ?)', [message, type || 'info', target_role || 'All']);

        // Send via Telegram
        // If target_role is 'Agent', we filter for Agents. Otherwise send to all (or handle per logic).
        // The broadcastMessage util already supports roleFilter.
        const tgResult = await broadcastMessage(
            `📢 *ANNOUNCEMENT*\n\n${message}`,
            target_role // Pass 'Agent' or null
        );

        await logActivity(req.user.id, 'BROADCAST_SENT', `Broadcast sent: ${message.substring(0, 50)}... (Target: ${target_role || 'All'})`, req.ip);

        res.json({
            success: true,
            message: 'Broadcast sent successfully',
            telegramStats: tgResult
        });
    } catch (error) {
        console.error('Send broadcast error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.sendAgentReport = async (req, res) => {
    try {
        const { agentId } = req.params;

        // Verify Agent
        const [users] = await pool.query("SELECT * FROM users WHERE id = ? AND role_id = (SELECT id FROM roles WHERE name = 'Agent')", [agentId]);
        if (users.length === 0) return res.status(404).json({ success: false, message: 'Agent not found' });
        const agent = users[0];

        if (!agent.telegram_chat_id) {
            return res.status(400).json({ success: false, message: 'Agent has not linked Telegram yet' });
        }

        // Gather Stats
        const [stats] = await pool.query(
            `SELECT 
                (SELECT COUNT(*) FROM users WHERE referred_by = ?) as total_referrals,
                (SELECT COALESCE(SUM(amount), 0) FROM commissions WHERE agent_id = ? AND status = 'paid') as earned,
                (SELECT COALESCE(SUM(amount), 0) FROM commissions WHERE agent_id = ? AND status = 'pending') as pending`,
            [agentId, agentId, agentId]
        );
        const { total_referrals, earned, pending } = stats[0];

        // Send Report
        const reportMsg =
            `📊 *AGENT PERFORMANCE REPORT*\n` +
            `👤 Agent: ${agent.name}\n` +
            `📅 Date: ${new Date().toLocaleDateString()}\n\n` +
            `👥 Total Referrals: \`${total_referrals}\`\n` +
            `💰 Earned Commission: \`${earned} ETB\`\n` +
            `⏳ Pending Commission: \`${pending} ETB\`\n\n` +
            `Keep up the great work! 🚀`;

        await sendCustomNotification(agent.telegram_chat_id, reportMsg);

        await logActivity(req.user.id, 'SEND_REPORT', `Sent report to agent ${agent.name}`, req.ip);
        res.json({ success: true, message: 'Report sent to agent via Telegram' });

    } catch (error) {
        console.error('Send agent report error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Helper methods for internal data fetching
async function getDashboardStatsData() {
    try {
        const [
            [shopCount],
            [userCount],
            [mauResult],
            [subscriptionStats],
            [revenueResult],
            [churnResult],
            [roleCounts],
            [commissionResult]
        ] = await Promise.all([
            pool.query('SELECT COUNT(*) as total FROM shops'),
            pool.query('SELECT COUNT(*) as total FROM users WHERE role_id != 1'),
            pool.query(
                `SELECT COUNT(DISTINCT user_id) as mau 
                FROM activity_logs 
                WHERE action = 'LOGIN' AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)`
            ),
            pool.query(
                `SELECT 
                    subscription_status,
                    COUNT(*) as count
                FROM shops
                GROUP BY subscription_status`
            ),
            pool.query(
                `SELECT COALESCE(SUM(amount), 0) as revenue FROM transactions WHERE status = 'success'`
            ),
            pool.query(
                `SELECT COUNT(*) as churned 
                FROM shops 
                WHERE subscription_status = 'expired' 
                AND subscription_expiry >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`
            ),
            pool.query(
                `SELECT r.name, COUNT(u.id) as count 
                 FROM roles r 
                 LEFT JOIN users u ON r.id = u.role_id 
                 GROUP BY r.name`
            ),
            pool.query(
                `SELECT COALESCE(SUM(amount), 0) as total FROM commissions WHERE status = 'paid'`
            )
        ]);

        const totalPaidShops = subscriptionStats.find(s => s.subscription_status === 'paid')?.count || 0;
        const churnedShops = churnResult[0].churned;
        const totalBase = totalPaidShops + churnedShops;

        // Churn Rate = (Lost Customers / Total Customers at Start of Period) * 100
        // We approximate Start Count as (Current Paid + Lost recently)
        const churnRate = totalBase > 0 ? ((churnedShops / totalBase) * 100).toFixed(2) : 0;

        return {
            totalShops: shopCount[0].total,
            totalUsers: userCount[0].total,
            totalCashiers: roleCounts.find(r => r.name === 'Cashier')?.count || 0,
            totalManagers: roleCounts.find(r => r.name === 'Inventory Manager')?.count || 0,
            totalAgents: roleCounts.find(r => r.name === 'Agent')?.count || 0,
            monthlyActiveUsers: mauResult[0].mau,
            revenue: parseFloat(revenueResult[0].revenue || 0).toFixed(2),
            totalCommissionsPaid: parseFloat(commissionResult[0].total || 0).toFixed(2),
            subscriptionBreakdown: subscriptionStats.filter(s => s.subscription_status !== 'free'),
            churnRate: `${churnRate}%`
        };
    } catch (error) {
        console.warn('Admin Dashboard Stats Error:', error.message);
        return {
            totalShops: 0,
            totalUsers: 0,
            monthlyActiveUsers: 0,
            revenue: "0.00",
            subscriptionBreakdown: [],
            churnRate: '0%'
        };
    }
}

async function getAllUsersData() {
    const [users] = await pool.query(
        `SELECT u.id, u.name, u.email, u.status, u.created_at, u.shop_id,
         r.name as role, 
         s.name as shop_name, 
         s.subscription_status,
         s.business_type,
         (SELECT COUNT(*) FROM shops WHERE owner_id = u.id) as total_shops,
         (SELECT COUNT(*) FROM shops WHERE owner_id = u.id AND subscription_status = 'paid') as paid_shops
         FROM users u
         JOIN roles r ON u.role_id = r.id
         LEFT JOIN shops s ON u.shop_id = s.id
         WHERE u.role_id != 1
         ORDER BY u.created_at DESC`
    );
    return users;
}

async function getBroadcastsData(limit = 10) {
    try {
        const [broadcasts] = await pool.query(
            `SELECT b.*, 
                    COALESCE(b.view_count, 0) as view_count,
                    (SELECT COUNT(DISTINCT user_id) FROM broadcast_views WHERE broadcast_id = b.id) as unique_views
             FROM broadcasts b 
             ORDER BY sent_at DESC 
             LIMIT ?`,
            [limit]
        );
        return broadcasts;
    } catch (error) {
        // Fallback if broadcast_views table doesn't exist
        const [broadcasts] = await pool.query(
            'SELECT *, 0 as view_count, 0 as unique_views FROM broadcasts ORDER BY sent_at DESC LIMIT ?',
            [limit]
        );
        return broadcasts;
    }
}

async function getActivityLogsData(limit = 50) {
    const [logs] = await pool.query(
        `SELECT a.*, u.name as user_name, u.email as user_email
         FROM activity_logs a
         LEFT JOIN users u ON a.user_id = u.id
         ORDER BY a.created_at DESC
         LIMIT ?`,
        [limit]
    );
    return logs;
}

async function getPaymentSettingData() {
    const [settings] = await pool.query(
        'SELECT setting_value FROM settings WHERE setting_key = ?',
        ['payment_required']
    );
    return settings[0]?.setting_value === 'true';
}

async function getRevenueAnalyticsData() {
    try {
        const [
            [totalRevenue],
            [activeSubscriptions],
            [actualRevenue],
            [currentMonth],
            [lastMonth],
            [paymentStats],
            [planData],
            [topCustomers],
            [agentLeaderboard],
            [recentActivity]
        ] = await Promise.all([
            pool.query(`SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE status = 'success'`),
            pool.query(`SELECT COUNT(DISTINCT id) as count FROM shops WHERE subscription_status = 'paid' AND subscription_expiry >= CURRENT_DATE`),
            pool.query(`SELECT DATE_FORMAT(created_at, '%b %Y') as month_label, COALESCE(SUM(amount), 0) as revenue FROM transactions WHERE status = 'success' AND created_at >= DATE_SUB(CURRENT_DATE, INTERVAL 12 MONTH) GROUP BY month_label`),
            pool.query(`SELECT COALESCE(SUM(amount), 0) as revenue FROM transactions WHERE status = 'success' AND MONTH(created_at) = MONTH(CURRENT_DATE) AND YEAR(created_at) = YEAR(CURRENT_DATE)`),
            pool.query(`SELECT COALESCE(SUM(amount), 0) as revenue FROM transactions WHERE status = 'success' AND MONTH(created_at) = MONTH(DATE_SUB(CURRENT_DATE, INTERVAL 1 MONTH)) AND YEAR(created_at) = YEAR(DATE_SUB(CURRENT_DATE, INTERVAL 1 MONTH))`),
            pool.query(`SELECT COUNT(*) as total, SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successful, SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed FROM transactions`),
            pool.query(`SELECT CASE WHEN amount >= 5000 THEN 'Yearly' ELSE 'Monthly' END as plan_type, COALESCE(SUM(amount), 0) as total_revenue FROM transactions WHERE status = 'success' GROUP BY CASE WHEN amount >= 5000 THEN 'Yearly' ELSE 'Monthly' END`),
            pool.query(`SELECT s.name as shop_name, u.name as owner_name, COALESCE(SUM(t.amount), 0) as total_paid, COUNT(t.id) as payment_count FROM transactions t LEFT JOIN shops s ON t.shop_id = s.id LEFT JOIN users u ON s.owner_id = u.id WHERE t.status = 'success' GROUP BY t.shop_id, s.name, u.name ORDER BY total_paid DESC LIMIT 5`),
            pool.query(`SELECT u.name, u.email, COALESCE(SUM(c.amount), 0) as total_earned, COUNT(c.id) as referral_count FROM users u JOIN commissions c ON u.id = c.agent_id WHERE c.status = 'paid' GROUP BY u.id, u.name, u.email ORDER BY total_earned DESC LIMIT 5`),
            pool.query(`SELECT s.created_at, sh.name as shop_name, s.total_amount FROM sales s JOIN shops sh ON s.shop_id = sh.id ORDER BY s.created_at DESC LIMIT 10`)
        ]);

        const mrr = (activeSubscriptions[0]?.count || 0) * 500;
        const arr = mrr * 12;

        const months = [];
        for (let i = 11; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            months.push(d.toLocaleString('default', { month: 'short', year: 'numeric' }));
        }

        const revenueByMonth = months.map(m => {
            const found = actualRevenue.find(r => r.month_label === m);
            return {
                month: m,
                revenue: found ? parseFloat(found.revenue) : 0
            };
        });

        const currentRev = parseFloat(currentMonth[0]?.revenue || 0);
        const lastRev = parseFloat(lastMonth[0]?.revenue || 0);
        const growthRate = lastRev > 0 ? ((currentRev - lastRev) / lastRev * 100).toFixed(2) : 0;
        const totalPayments = paymentStats[0]?.total || 0;
        const successfulPayments = paymentStats[0]?.successful || 0;
        const successRate = totalPayments > 0 ? ((successfulPayments / totalPayments) * 100).toFixed(2) : 100;

        return {
            totalRevenue: parseFloat(totalRevenue[0]?.total || 0),
            mrr: parseFloat(mrr),
            arr: parseFloat(arr),
            currentMonthRevenue: currentRev,
            lastMonthRevenue: lastRev,
            growthRate: parseFloat(growthRate),
            revenueByMonth,
            paymentStats: {
                total: totalPayments,
                successful: successfulPayments,
                failed: paymentStats[0]?.failed || 0
            },
            successRate: parseFloat(successRate),
            revenueByPlan: planData.map(p => ({
                plan_type: p.plan_type,
                total_revenue: parseFloat(p.total_revenue)
            })),
            topCustomers: topCustomers || [],
            agentLeaderboard: agentLeaderboard || [],
            recentActivity: recentActivity || []
        };
    } catch (error) {
        console.warn('Failed to fetch revenue stats (likely missing transactions table):', error.message);
        return {
            totalRevenue: 0,
            mrr: 0,
            arr: 0,
            currentMonthRevenue: 0,
            lastMonthRevenue: 0,
            growthRate: 0,
            revenueByMonth: [],
            paymentStats: { total: 0, successful: 0, failed: 0 },
            successRate: 0,
            revenueByPlan: [],
            topCustomers: []
        };
    }
}

async function getAgentSystemSettingData() {
    const [settings] = await pool.query(
        'SELECT setting_value FROM settings WHERE setting_key = ?',
        ['agent_system_enabled']
    );
    return settings[0]?.setting_value === 'true';
}

async function getCommissionsData() {
    try {
        const [commissions] = await pool.query(
            `SELECT c.*, u.name as agent_name, u.email as agent_email, s.name as shop_name
            FROM commissions c
            JOIN users u ON c.agent_id = u.id
            JOIN shops s ON c.referred_shop_id = s.id
            ORDER BY c.created_at DESC`
        );
        return commissions;
    } catch (error) {
        console.warn('Failed to fetch commissions (likely missing commissions table):', error.message);
        return [];
    }
}

// Public API methods
exports.getDashboardStats = async (req, res) => {
    try {
        const stats = await getDashboardStatsData();
        res.json({ success: true, stats });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getRevenueAnalytics = async (req, res) => {
    try {
        const analytics = await getRevenueAnalyticsData();
        res.json({ success: true, analytics });
    } catch (error) {
        console.error('Revenue analytics error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getActivityLogs = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const logs = await getActivityLogsData(limit);
        res.json({ success: true, logs });
    } catch (error) {
        console.error('Get activity logs error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getPaymentSetting = async (req, res) => {
    try {
        const enabled = await getPaymentSettingData();
        res.json({ success: true, enabled });
    } catch (error) {
        console.error('Get payment setting error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const users = await getAllUsersData();
        res.json({ success: true, users });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getBroadcasts = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const broadcasts = await getBroadcastsData(limit);
        res.json({ success: true, broadcasts });
    } catch (error) {
        console.error('Get broadcasts error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getCombinedDashboardData = async (req, res) => {
    try {
        // Execute sequentially to save DB connections on limited plans
        const stats = await getDashboardStatsData();
        const users = await getAllUsersData();
        const broadcasts = await getBroadcastsData(10);
        const logs = await getActivityLogsData(50);
        const paymentSetting = await getPaymentSettingData();
        const revenueData = await getRevenueAnalyticsData();
        const agentSystemEnabled = await getAgentSystemSettingData();
        const commissions = await getCommissionsData();

        res.json({
            success: true,
            data: { stats, users, broadcasts, logs, paymentSetting, revenueData, agentSystemEnabled, commissions }
        });
    } catch (error) {
        console.error('Combined dashboard data error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Toggle methods (kept original)
exports.togglePayment = async (req, res) => {
    try {
        const { enabled } = req.body;
        const value = enabled ? 'true' : 'false';
        await pool.query('UPDATE settings SET setting_value = ? WHERE setting_key = ?', [value, 'payment_required']);
        await logActivity(req.user.id, 'TOGGLE_PAYMENT', `Payment requirement ${enabled ? 'enabled' : 'disabled'}`, req.ip);
        res.json({ success: true, message: `Payment requirement ${enabled ? 'enabled' : 'disabled'}`, enabled });
    } catch (error) {
        console.error('Toggle payment error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.toggleAgentSystem = async (req, res) => {
    try {
        const { enabled } = req.body;
        const value = enabled ? 'true' : 'false';
        await pool.query('UPDATE settings SET setting_value = ? WHERE setting_key = ?', [value, 'agent_system_enabled']);
        await logActivity(req.user.id, 'TOGGLE_AGENT_SYSTEM', `Agent system ${enabled ? 'enabled' : 'disabled'}`, req.ip);
        res.json({ success: true, message: `Agent system ${enabled ? 'enabled' : 'disabled'}`, enabled });
    } catch (error) {
        console.error('Toggle agent system error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.updateCommissionStatus = async (req, res) => {
    try {
        const { commissionId } = req.params;
        const { status } = req.body;
        if (!['pending', 'paid', 'cancelled'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const payment_date = status === 'paid' ? new Date() : null;

        await pool.query('UPDATE commissions SET status = ?, payment_date = ? WHERE id = ?', [status, payment_date, commissionId]);
        await logActivity(req.user.id, 'COMMISSION_STATUS_CHANGE', `Changed commission ${commissionId} status to ${status}`, req.ip);
        res.json({ success: true, message: 'Commission status updated' });
    } catch (error) {
        console.error('Update commission status error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.toggleUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const { status } = req.body;
        if (!['active', 'inactive', 'banned'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }
        await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, userId]);
        await logActivity(req.user.id, 'USER_STATUS_CHANGE', `Changed user ${userId} status to ${status}`, req.ip);
        res.json({ success: true, message: 'User status updated' });
    } catch (error) {
        console.error('Toggle user status error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getUserShops = async (req, res) => {
    try {
        const { userId } = req.params;
        const [shops] = await pool.query(
            `SELECT id, name, subscription_status, subscription_expiry, created_at, logo_url, business_type 
             FROM shops 
             WHERE owner_id = ? 
             ORDER BY created_at DESC`,
            [userId]
        );
        res.json({ success: true, shops });
    } catch (error) {
        console.error('Get user shops error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const { userId } = req.params;

        // Don't allow deleting self
        if (userId == req.user.id) {
            return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
        }

        // Start transaction for clean deletion
        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            // Delete associated data first or set null depending on schema
            // For now, simple delete of user. 
            // In a real system, you might want to soft-delete or transfer ownership.
            await connection.query('DELETE FROM users WHERE id = ?', [userId]);

            await connection.commit();
            await logActivity(req.user.id, 'USER_DELETED', `Deleted user ${userId}`, req.ip);
            res.json({ success: true, message: 'User deleted successfully' });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

exports.getShopsByStatus = async (req, res) => {
    try {
        const { status } = req.params;
        const [shops] = await pool.query(
            `SELECT s.id, s.name, s.subscription_status, s.subscription_expiry, s.created_at, s.business_type,
                    u.name as owner_name, u.email as owner_email
             FROM shops s
             JOIN users u ON s.owner_id = u.id
             WHERE s.subscription_status = ?
             ORDER BY s.created_at DESC`,
            [status]
        );
        res.json({ success: true, shops });
    } catch (error) {
        console.error('Get shops by status error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

