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

        // Parallel queries for better performance
        const [
            productsResult,         // 0
            lowStockResult,         // 1
            totalStatsResult,       // 2
            monthlyResult,          // 3
            dailyRevenueResult,     // 4
            topProductsResult,      // 5
            staffResult,            // 6
            shopResult,             // 7
            broadcastsResult        // 8
        ] = await Promise.all([
            // 0: Products (limit to 50 for performance)
            pool.query(
                `SELECT p.*, i.quantity, i.low_stock_threshold 
                 FROM products p 
                 LEFT JOIN inventory i ON p.id = i.product_id 
                 WHERE p.shop_id = ? 
                 ORDER BY p.created_at DESC LIMIT 50`,
                [shopId]
            ),
            // 1: Low stock products
            pool.query(
                `SELECT p.*, i.quantity, i.low_stock_threshold 
                 FROM products p 
                 JOIN inventory i ON p.id = i.product_id 
                 WHERE p.shop_id = ? AND i.quantity <= i.low_stock_threshold 
                 LIMIT 20`,
                [shopId]
            ),
            // 2: Total Sales (all time)
            pool.query(`
                SELECT 
                    COALESCE(SUM(total_amount), 0) as totalRevenue,
                    COUNT(*) as totalOrders
                FROM sales 
                WHERE shop_id = ?
            `, [shopId]),
            // 3: Monthly Revenue (current month only)
            pool.query(`
                SELECT COALESCE(SUM(total_amount), 0) as monthlyRevenue
                FROM sales
                WHERE shop_id = ? 
                AND MONTH(created_at) = MONTH(CURDATE()) 
                AND YEAR(created_at) = YEAR(CURDATE())
            `, [shopId]),
            // 4: Daily Revenue (Last 30 Days)
            pool.query(`
                SELECT DATE(created_at) as date, COALESCE(SUM(total_amount), 0) as revenue
                FROM sales
                WHERE shop_id = ? AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                GROUP BY DATE(created_at)
                ORDER BY date ASC
            `, [shopId]),
            // 5: Top Products
            pool.query(`
                SELECT p.name, SUM(si.quantity) as total_sold
                FROM sale_items si
                JOIN sales s ON si.sale_id = s.id
                JOIN products p ON si.product_id = p.id
                WHERE s.shop_id = ? AND s.created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                GROUP BY p.id, p.name
                ORDER BY total_sold DESC
                LIMIT 5
            `, [shopId]),
            // 6: Staff (only for shop owners)
            role === 'Shop Owner'
                ? pool.query('SELECT id, name, email, role_id, status FROM users WHERE shop_id = ? AND id != ?', [shopId, userId])
                : Promise.resolve([[]]),
            // 7: Shop details (only for shop owners)
            role === 'Shop Owner'
                ? pool.query('SELECT * FROM shops WHERE id = ?', [shopId])
                : Promise.resolve([[]]),
            // 8: Latest broadcasts
            pool.query('SELECT * FROM broadcasts ORDER BY sent_at DESC LIMIT 5')
        ]);

        // Helper to safely get value regardless of case (MySQL vs Postgres)
        const getVal = (obj, key) => {
            if (!obj) return 0;
            return obj[key] !== undefined ? obj[key] : (obj[key.toLowerCase()] || 0);
        };


        // Fill in missing days for the last 30 days
        const last30Days = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            last30Days.push(date.toISOString().split('T')[0]);
        }

        const salesMap = new Map();
        dailyRevenueResult[0].forEach(r => {
            // Handle both MySQL Date object and PostgreSQL string/Date
            const dateObj = new Date(r.date || r.DATE);
            const dateStr = dateObj.toISOString().split('T')[0];
            salesMap.set(dateStr, parseFloat(r.revenue || r.REVENUE || 0));
        });

        let cumulativeTotal = 0;
        const dailyRevenue = last30Days.map(dateStr => {
            const dayRevenue = salesMap.get(dateStr) || 0;
            // cumulativeTotal += dayRevenue; // UNCOMMENT THIS if you want strictly cumulative from 0

            // However, typically "Daily Revenue" charts show daily fluctuations. 
            // If the user wants to see "Revenue Reached", we should strictly accumulate.
            // Based on user request "revenue reched in 39500", they want cumulative.

            cumulativeTotal += dayRevenue;

            return {
                date: new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                revenue: cumulativeTotal
            };
        });

        const analytics = {
            totalRevenue: parseFloat(getVal(totalStatsResult[0][0], 'totalRevenue')),
            totalSales: getVal(totalStatsResult[0][0], 'totalOrders'),
            monthlyRevenue: parseFloat(getVal(monthlyResult[0][0], 'monthlyRevenue')),
            dailyRevenue,
            topProducts: topProductsResult[0] || []
        };

        console.log('📊 DEBUG DASHBOARD ANALYTICS:', {
            shopId,
            rawTopProducts: topProductsResult[0],
            rawDaily: dailyRevenueResult[0],
            rawMonthly: monthlyResult[0],
            rawTotal: totalStatsResult[0],
            mappedAnalytics: analytics
        });


        res.json({
            success: true,
            data: {
                products: productsResult[0],
                lowStock: lowStockResult[0],
                analytics,
                staff: staffResult[0],
                shop: shopResult[0][0] || null,
                broadcasts: broadcastsResult[0] || []
            }
        });
    } catch (error) {
        console.error('Dashboard data error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch dashboard data' });
    }
});

module.exports = router;
