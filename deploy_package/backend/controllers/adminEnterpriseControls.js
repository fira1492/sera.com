const { pool } = require('../config/db');
const { logActivity } = require('../utils/logger');

// Manual Subscription Override (God Mode)
exports.grantFreeAccess = async (req, res) => {
    try {
        const { shopId, days, plan } = req.body;

        if (!shopId || !days) {
            return res.status(400).json({ success: false, message: 'Shop ID and days required' });
        }

        // Get current shop info
        const [shops] = await pool.query('SELECT subscription_expiry, subscription_status, name, subscription_plan FROM shops WHERE id = ?', [shopId]);
        if (shops.length === 0) {
            return res.status(404).json({ success: false, message: 'Shop not found' });
        }

        let currentExpiry = new Date(shops[0].subscription_expiry);
        if (isNaN(currentExpiry.getTime()) || currentExpiry < new Date()) {
            currentExpiry = new Date(); // If expired or invalid, start from today
        }

        currentExpiry.setDate(currentExpiry.getDate() + parseInt(days));
        const newExpiry = currentExpiry.toISOString().split('T')[0];
        const newPlan = plan || shops[0].subscription_plan || 'pro';

        await pool.query(
            "UPDATE shops SET subscription_status = 'paid', subscription_expiry = ?, subscription_plan = ? WHERE id = ?",
            [newExpiry, newPlan, shopId]
        );

        await logActivity(req.user.id, 'ADMIN_GRANT_ACCESS', `Granted ${days} days ${newPlan.toUpperCase()} access to ${shops[0].name} (ID: ${shopId})`, req.ip);

        res.json({
            success: true,
            message: `Successfully granted ${days} days of ${newPlan.toUpperCase()} access to ${shops[0].name}`,
            newExpiry
        });
    } catch (error) {
        console.error('Grant free access error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get Churn Warnings (Shops expiring soon)
exports.getChurnWarnings = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];

        const [expiringShops] = await pool.query(
            `SELECT s.id, s.name, s.subscription_status, s.subscription_expiry,
                    u.name as owner_name, u.email, u.phone
             FROM shops s
             JOIN users u ON s.owner_id = u.id
             WHERE s.subscription_expiry BETWEEN ? AND ?
             AND s.subscription_status IN ('trial', 'paid')
             ORDER BY s.subscription_expiry ASC`,
            [today, tomorrowStr]
        );

        res.json({
            success: true,
            churnWarnings: expiringShops,
            count: expiringShops.length
        });
    } catch (error) {
        console.error('Get churn warnings error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
