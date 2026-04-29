const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const { pool } = require('../config/db');

// Get all dashboard data in one request
router.get('/data', authenticate, async (req, res) => {
    try {
        const userId = req.user.id;
        const shopId = req.user.shop_id;
        const role = req.user.role_name;

        const isStaff = role === 'Cashier' || role === 'Waiter';
        const errorLog = [];

        // Parallel queries for better performance with individual error handling
        const wrapInfo = async (promise, name) => {
            try {
                const [results] = await promise;
                return results;
            } catch (err) {
                console.error(`⚠️ Dashboard Sub-query failed (${name}):`, err.message);
                errorLog.push({ section: name, error: err.message }); // Collect error
                return []; // Return empty results
            }
        };

        const [
            products,               // 0
            lowStock,               // 1
            totalStats,             // 2
            monthlyStats,           // 3
            dailyRevenue,           // 4
            topProducts,            // 5
            staff,                  // 6
            shop,                   // 7
            broadcasts,             // 8
            expiredStock,           // 9
            todayStats              // 10
        ] = await Promise.all([
            // 0: Products
            wrapInfo(pool.query(
                `SELECT p.*, i.quantity, i.low_stock_threshold, i.expiry_date
                 FROM products p 
                 LEFT JOIN inventory i ON p.id = i.product_id 
                 WHERE p.shop_id = ? 
                 ORDER BY p.created_at DESC LIMIT 50`,
                [shopId]
            ), 'Products'),

            // 1: Low stock products
            wrapInfo(pool.query(
                `SELECT p.*, i.quantity, i.low_stock_threshold 
                 FROM products p 
                 JOIN inventory i ON p.id = i.product_id 
                 WHERE p.shop_id = ? AND i.quantity <= i.low_stock_threshold 
                 LIMIT 20`,
                [shopId]
            ), 'LowStock'),

            // 2: Total Sales & Revenue
            wrapInfo(pool.query(`
                SELECT 
                    COALESCE(SUM(total_amount - refunded_amount), 0) as totalRevenue,
                    COUNT(id) as totalOrders,
                    COALESCE(SUM(total_amount - refunded_amount), 0) - COALESCE((
                        SELECT SUM((si.quantity - COALESCE(ret.qty, 0)) * si.purchase_price)
                        FROM sale_items si
                        JOIN sales s2 ON si.sale_id = s2.id
                        LEFT JOIN (
                            SELECT sale_id, product_id, SUM(quantity) as qty 
                            FROM returns GROUP BY sale_id, product_id
                        ) ret ON si.sale_id = ret.sale_id AND si.product_id = ret.product_id
                        WHERE s2.shop_id = ? AND s2.status != 'returned' ${isStaff ? 'AND s2.staff_id = ?' : ''}
                    ), 0) as totalProfit
                FROM sales
                WHERE shop_id = ? AND status != 'returned' ${isStaff ? 'AND staff_id = ?' : ''}
            `, isStaff ? [shopId, userId, shopId, userId] : [shopId, shopId]), 'TotalStats'),

            // 3: Monthly Revenue & Profit
            wrapInfo(pool.query(`
                SELECT 
                    COALESCE(SUM(total_amount - refunded_amount), 0) as monthlyRevenue,
                    COALESCE(SUM(total_amount - refunded_amount), 0) - COALESCE((
                        SELECT SUM((si.quantity - COALESCE(ret.qty, 0)) * si.purchase_price)
                        FROM sale_items si
                        JOIN sales s2 ON si.sale_id = s2.id
                        LEFT JOIN (
                            SELECT sale_id, product_id, SUM(quantity) as qty 
                            FROM returns GROUP BY sale_id, product_id
                        ) ret ON si.sale_id = ret.sale_id AND si.product_id = ret.product_id
                        WHERE s2.shop_id = ? AND s2.status != 'returned' 
                        AND MONTH(s2.created_at) = MONTH(CURDATE()) AND YEAR(s2.created_at) = YEAR(CURDATE())
                        ${isStaff ? 'AND s2.staff_id = ?' : ''}
                    ), 0) as monthlyProfit
                FROM sales
                WHERE shop_id = ? AND status != 'returned' 
                AND MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE())
                ${isStaff ? 'AND staff_id = ?' : ''}
            `, isStaff ? [shopId, userId, shopId, userId] : [shopId, shopId]), 'MonthlyRevenue'),

            // 4: Daily Revenue (Last 30 Days)
            wrapInfo(pool.query(`
                SELECT DATE(created_at) as date, SUM(total_amount - refunded_amount) as revenue
                FROM sales
                WHERE shop_id = ? AND status != 'returned' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                ${isStaff ? 'AND staff_id = ?' : ''}
                GROUP BY DATE(created_at)
                ORDER BY date ASC
            `, isStaff ? [shopId, userId] : [shopId]), 'DailyRevenue'),

            // 5: Top Products
            wrapInfo(pool.query(`
                SELECT p.name, SUM(si.quantity) as total_sold
                FROM sale_items si
                JOIN sales s ON si.sale_id = s.id
                JOIN products p ON si.product_id = p.id
                WHERE s.shop_id = ? AND s.created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                ${isStaff ? 'AND s.staff_id = ?' : ''}
                GROUP BY p.id, p.name
                ORDER BY total_sold DESC
                LIMIT 5
            `, isStaff ? [shopId, userId] : [shopId]), 'TopProducts'),

            // 6: Staff
            role === 'Shop Owner' || role === 'Admin'
                ? wrapInfo(pool.query('SELECT id, name, email, role_id, status FROM users WHERE shop_id = ? AND id != ?', [shopId, userId]), 'Staff')
                : Promise.resolve([[]]),

            // 7: Shop details
            wrapInfo(pool.query('SELECT name, business_type, last_payment_date, receipt_header, receipt_footer, logo_url, subscription_status, subscription_expiry FROM shops WHERE id = ?', [shopId]), 'ShopDetails'),

            // 8: Broadcasts
            wrapInfo(pool.query(
                `SELECT * FROM broadcasts 
                 WHERE (target_role = 'All' OR target_role = ? OR target_role IS NULL)
                 AND sent_at >= ?
                 ORDER BY sent_at DESC LIMIT 5`,
                [req.user.role_name, req.user.created_at]
            ), 'Broadcasts'),

            // 9: Expired stock
            wrapInfo(pool.query(
                `SELECT p.*, i.quantity, i.expiry_date
                 FROM products p
                 JOIN inventory i ON p.id = i.product_id
                 WHERE p.shop_id = ? AND i.expiry_date IS NOT NULL 
                 AND (
                    (LOWER(p.category) IN ('medicine', 'pharmacy', 'medical', 'pharma') AND i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 6 MONTH))
                    OR 
                    (LOWER(p.category) NOT IN ('medicine', 'pharmacy', 'medical', 'pharma') AND i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY))
                 )
                 ORDER BY i.expiry_date ASC LIMIT 20`,
                [shopId]
            ), 'ExpiredStock'),

            // 10: Today's Stats
            wrapInfo(pool.query(`
                SELECT 
                    COALESCE(SUM(total_amount - refunded_amount), 0) as todayRevenue,
                    COUNT(id) as todayOrders,
                    COALESCE(SUM(total_amount - refunded_amount), 0) - COALESCE((
                        SELECT SUM((si.quantity - COALESCE(ret.qty, 0)) * si.purchase_price)
                        FROM sale_items si
                        JOIN sales s2 ON si.sale_id = s2.id
                        LEFT JOIN (
                            SELECT sale_id, product_id, SUM(quantity) as qty 
                            FROM returns GROUP BY sale_id, product_id
                        ) ret ON si.sale_id = ret.sale_id AND si.product_id = ret.product_id
                        WHERE s2.shop_id = ? AND s2.status != 'returned' AND s2.created_at >= CURDATE()
                        ${isStaff ? 'AND s2.staff_id = ?' : ''}
                    ), 0) as todayProfit
                FROM sales
                WHERE shop_id = ? AND status != 'returned' AND created_at >= CURDATE()
                ${isStaff ? 'AND staff_id = ?' : ''}
            `, isStaff ? [shopId, userId, shopId, userId] : [shopId, shopId]), 'TodayStats')
        ]);

        // Process results
        const stats = totalStats[0] || {};
        const month = monthlyStats[0] || {};
        const today = todayStats[0] || {};

        // Helper to safely get value (supporting both lowercase and uppercase keys)
        const getV = (obj, key) => {
            if (!obj) return 0;
            return parseFloat(obj[key] || obj[key.toLowerCase()] || 0);
        };

        // Fill in missing days for the last 30 days chart
        const last30Days = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            last30Days.push(date.toISOString().split('T')[0]);
        }

        const salesMap = new Map();
        dailyRevenue.forEach(r => {
            const dateStr = new Date(r.date || r.DATE).toISOString().split('T')[0];
            salesMap.set(dateStr, parseFloat(r.revenue || r.REVENUE || 0));
        });

        const chartData = last30Days.map(dateStr => ({
            date: new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            revenue: salesMap.get(dateStr) || 0
        }));

        res.json({
            success: true,
            data: {
                products,
                lowStock,
                analytics: {
                    totalRevenue: getV(stats, 'totalRevenue'),
                    totalProfit: getV(stats, 'totalProfit'),
                    totalSales: getV(stats, 'totalOrders'),
                    todayRevenue: getV(today, 'todayRevenue'),
                    todayOrders: getV(today, 'todayOrders'),
                    todayProfit: getV(today, 'todayProfit'),
                    monthlyRevenue: getV(month, 'monthlyRevenue'),
                    monthlyProfit: getV(month, 'monthlyProfit'),
                    dailyRevenue: chartData,
                    topProducts: topProducts || []
                },
                staff: staff || [],
                shop: shop?.[0] || null,
                broadcasts,
                expiredStock
            },
            errors: errorLog.length > 0 ? errorLog : undefined
        });
    } catch (error) {
        console.error('Dashboard data error:', error);
        res.status(500).json({ success: false, error: 'Dashboard error', details: error.message });
    }
});

// Analytics: Product Performance
router.get('/analytics/products', authenticate, async (req, res) => {
    try {
        const shopId = req.user.shop_id;

        const query = `
            SELECT 
                p.id, 
                p.name, 
                p.category,
                p.price as current_price,
                COALESCE(SUM(si.quantity - COALESCE(ret.qty, 0)), 0) as total_sold,
                COALESCE(SUM((si.quantity - COALESCE(ret.qty, 0)) * (si.price_at_sale * (CASE WHEN s.original_total > 0 THEN (1 - s.discount_amount / s.original_total) ELSE 1 END))), 0) as total_revenue,
                COALESCE(SUM((si.quantity - COALESCE(ret.qty, 0)) * si.purchase_price), 0) as total_cost,
                COALESCE(SUM(
                    ((si.quantity - COALESCE(ret.qty, 0)) * (si.price_at_sale * (CASE WHEN s.original_total > 0 THEN (1 - s.discount_amount / s.original_total) ELSE 1 END)))
                    - 
                    ((si.quantity - COALESCE(ret.qty, 0)) * si.purchase_price)
                ), 0) as total_profit
            FROM products p
            JOIN sale_items si ON p.id = si.product_id
            JOIN sales s ON si.sale_id = s.id
            LEFT JOIN (
                SELECT sale_id, product_id, SUM(quantity) as qty 
                FROM returns GROUP BY sale_id, product_id
            ) ret ON si.sale_id = ret.sale_id AND si.product_id = ret.product_id
            WHERE p.shop_id = ? 
            AND s.status != 'returned'
            GROUP BY p.id
            ORDER BY total_profit ASC
        `;

        const [results] = await pool.query(query, [shopId]);
        res.json({ success: true, data: results });
    } catch (err) {
        console.error('Analytics error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// Get broadcast view statistics (Admin only)
router.get('/broadcast/:id/stats', authenticate, async (req, res) => {
    try {
        const { id } = req.params;

        // Check if user is Admin (case-insensitive)
        if (req.user.role_name?.toLowerCase() !== 'admin') {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        const [statsRows] = await pool.query(`
            SELECT 
                COALESCE(SUM(1), 0) as total_impressions,
                COUNT(DISTINCT user_id) as unique_views
            FROM broadcast_views 
            WHERE broadcast_id = ?
        `, [id]);

        const [recentViewers] = await pool.query(`
            SELECT 
                u.name, 
                u.email, 
                r.name as role,
                bv.viewed_at
            FROM broadcast_views bv
            JOIN users u ON bv.user_id = u.id
            JOIN roles r ON u.role_id = r.id
            WHERE bv.broadcast_id = ?
            ORDER BY bv.viewed_at DESC
            LIMIT 50
        `, [id]);

        res.json({
            success: true,
            stats: statsRows[0] || { total_impressions: 0, unique_views: 0 },
            recentViewers
        });
    } catch (error) {
        console.error('Broadcast stats error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Mark broadcast as viewed (Client side)
router.post('/broadcast/:id/view', authenticate, async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        // Insert view record (ignore if already viewed because of UNIQUE KEY)
        await pool.query(
            'INSERT IGNORE INTO broadcast_views (broadcast_id, user_id) VALUES (?, ?)',
            [id, userId]
        );

        // Increment de-normalized view count
        await pool.query(
            'UPDATE broadcasts SET view_count = view_count + 1 WHERE id = ?',
            [id]
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Record broadcast view error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
