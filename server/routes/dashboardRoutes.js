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

        // List to collect errors
        const errorLog = [];

        // Parallel queries for better performance with individual error handling
        const wrapInfo = async (promise, name) => {
            try {
                return await promise;
            } catch (err) {
                console.error(`⚠️ Dashboard Sub-query failed (${name}):`, err.message);
                errorLog.push({ section: name, error: err.message }); // Collect error
                return [[], []]; // Return empty results
            }
        };

        // Calculate expiry threshold (7 days from now)
        const expiryThreshold = new Date();
        expiryThreshold.setDate(expiryThreshold.getDate() + 7);
        const expiryDateStr = expiryThreshold.toISOString().split('T')[0];

        const [
            productsResult,         // 0
            lowStockResult,         // 1
            totalStatsResult,       // 2
            monthlyResult,          // 3
            dailyRevenueResult,     // 4
            topProductsResult,      // 5
            staffResult,            // 6
            shopResult,             // 7
            broadcastsResult,       // 8
            expiredStockResult      // 9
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
            // 2: Total Sales & Revenue (Corrected for returns)
            wrapInfo(pool.query(`
                SELECT 
                    (SELECT COALESCE(SUM(total_amount - refunded_amount), 0) FROM sales WHERE shop_id = ? AND status != 'returned') as totalRevenue,
                    (SELECT COUNT(id) FROM sales WHERE shop_id = ? AND status != 'returned') as totalOrders,
                    (
                        -- Profit Calculation: (Sales Profit - Refunded Profit)
                        SELECT COALESCE(SUM(
                            (si.quantity * (si.price_at_sale - COALESCE(si.purchase_price, 0))) 
                            - 
                            (COALESCE((SELECT SUM(r.quantity) FROM returns r WHERE r.sale_id = si.sale_id AND r.product_id = si.product_id), 0) * (si.price_at_sale - COALESCE(si.purchase_price, 0)))
                        ), 0)
                        FROM sale_items si
                        JOIN sales s ON si.sale_id = s.id
                        WHERE s.shop_id = ? AND s.status != 'returned'
                    ) as totalProfit
            `, [shopId, shopId, shopId]), 'TotalStats'),

            // 3: Monthly Revenue & Profit
            wrapInfo(pool.query(`
                SELECT 
                    (
                        SELECT COALESCE(SUM(total_amount - refunded_amount), 0) 
                        FROM sales 
                        WHERE shop_id = ? 
                        AND status != 'returned'
                        AND MONTH(created_at) = MONTH(CURDATE()) 
                        AND YEAR(created_at) = YEAR(CURDATE())
                    ) as monthlyRevenue,
                    (
                        SELECT COALESCE(SUM(
                            (si.quantity * (si.price_at_sale - COALESCE(si.purchase_price, 0))) 
                            - 
                            (COALESCE((SELECT SUM(r.quantity) FROM returns r WHERE r.sale_id = si.sale_id AND r.product_id = si.product_id), 0) * (si.price_at_sale - COALESCE(si.purchase_price, 0)))
                        ), 0)
                        FROM sale_items si
                        JOIN sales s ON si.sale_id = s.id
                        WHERE s.shop_id = ? 
                        AND s.status != 'returned'
                        AND MONTH(s.created_at) = MONTH(CURDATE()) 
                        AND YEAR(s.created_at) = YEAR(CURDATE())
                    ) as monthlyProfit
            `, [shopId, shopId]), 'MonthlyRevenue'),

            // 4: Daily Revenue (Last 30 Days)
            wrapInfo(pool.query(`
                SELECT DATE(created_at) as date, SUM(total_amount - refunded_amount) as revenue
                FROM sales
                WHERE shop_id = ? AND status != 'returned' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                GROUP BY DATE(created_at)
                ORDER BY date ASC
            `, [shopId]), 'DailyRevenue'),
            // 5: Top Products
            wrapInfo(pool.query(`
                SELECT p.name, SUM(si.quantity) as total_sold
                FROM sale_items si
                JOIN sales s ON si.sale_id = s.id
                JOIN products p ON si.product_id = p.id
                WHERE s.shop_id = ? AND s.created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                GROUP BY p.id, p.name
                ORDER BY total_sold DESC
                LIMIT 5
            `, [shopId]), 'TopProducts'),
            // 6: Staff (Restricted to Owners)
            role === 'Shop Owner' || role === 'Admin'
                ? wrapInfo(pool.query('SELECT id, name, email, role_id, status FROM users WHERE shop_id = ? AND id != ?', [shopId, userId]), 'Staff')
                : Promise.resolve([[]]),
            // 7: Shop details (Visible to all staff for logo/branding)
            wrapInfo(pool.query('SELECT name, business_type, last_payment_date, receipt_header, receipt_footer, logo_url, subscription_status, subscription_expiry FROM shops WHERE id = ?', [shopId]), 'ShopDetails'),
            // 8: Latest broadcasts (Filtered by role and registration date)
            wrapInfo(pool.query(
                `SELECT * FROM broadcasts 
                 WHERE (target_role = 'All' OR target_role = ? OR target_role IS NULL)
                 AND sent_at >= ?
                 ORDER BY sent_at DESC LIMIT 5`,
                [req.user.role_name, req.user.created_at]
            ), 'Broadcasts'),
            // 9: Expired or Near-Expiry Products (Conditional Logic)
            wrapInfo(pool.query(
                `SELECT p.*, i.quantity, i.expiry_date
                 FROM products p
                 JOIN inventory i ON p.id = i.product_id
                 WHERE p.shop_id = ? 
                 AND i.expiry_date IS NOT NULL 
                 AND (
                    (LOWER(p.category) IN ('medicine', 'pharmacy', 'medical', 'pharma') AND i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 6 MONTH))
                    OR 
                    (LOWER(p.category) NOT IN ('medicine', 'pharmacy', 'medical', 'pharma') AND i.expiry_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY))
                 )
                 ORDER BY i.expiry_date ASC
                 LIMIT 20`,
                [shopId]
            ), 'ExpiredStock')
        ]);

        // Helper to safely get value regardless of case (MySQL vs Postgres)
        const getVal = (obj, key) => {
            if (!obj) return 0;
            return obj[key] !== undefined ? obj[key] : (obj[key.toLowerCase()] || 0);
        };

        const firstRow = (arr) => (arr && arr[0] && arr[0][0]) ? arr[0][0] : {};

        // Fill in missing days for the last 30 days
        const last30Days = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            last30Days.push(date.toISOString().split('T')[0]);
        }

        const salesMap = new Map();
        if (dailyRevenueResult && dailyRevenueResult[0]) {
            dailyRevenueResult[0].forEach(r => {
                const dateObj = new Date(r.date || r.DATE);
                const dateStr = dateObj.toISOString().split('T')[0];
                salesMap.set(dateStr, parseFloat(r.revenue || r.REVENUE || 0));
            });
        }

        let cumulativeTotal = 0;
        const dailyRevenue = last30Days.map(dateStr => {
            const dayRevenue = salesMap.get(dateStr) || 0;
            cumulativeTotal += dayRevenue;

            return {
                date: new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                revenue: cumulativeTotal
            };
        });

        const analytics = {
            totalRevenue: role === 'Cashier' ? 0 : parseFloat(getVal(firstRow(totalStatsResult), 'totalRevenue')),
            totalProfit: role === 'Cashier' ? 0 : parseFloat(getVal(firstRow(totalStatsResult), 'totalProfit')),
            totalSales: getVal(firstRow(totalStatsResult), 'totalOrders'),
            monthlyRevenue: role === 'Cashier' ? 0 : parseFloat(getVal(firstRow(monthlyResult), 'monthlyRevenue')),
            monthlyProfit: role === 'Cashier' ? 0 : parseFloat(getVal(firstRow(monthlyResult), 'monthlyProfit')),
            dailyRevenue: role === 'Cashier' ? [] : dailyRevenue,
            topProducts: (topProductsResult && topProductsResult[0]) ? topProductsResult[0] : []
        };

        res.json({
            success: true,
            data: {
                products: productsResult[0] || [],
                lowStock: lowStockResult[0] || [],
                analytics,
                staff: staffResult[0] || [],
                shop: shopResult[0]?.[0] || null,
                broadcasts: broadcastsResult[0] || [],
                expiredStock: expiredStockResult[0] || []
            },
            errors: errorLog.length > 0 ? errorLog : undefined // Send errors if any
        });
    } catch (error) {
        console.error('Dashboard data error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch dashboard data', details: error.message });
    }
});

module.exports = router;
