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
            productsResult,
            lowStockResult,
            statsResult,
            dailyRevenueResult,
            topProductsResult,
            staffResult,
            shopResult,
            broadcastsResult
        ] = await Promise.all([
            // Products (limit to 50 for performance)
            pool.query(
                `SELECT p.*, i.quantity, i.low_stock_threshold 
                 FROM products p 
                 LEFT JOIN inventory i ON p.id = i.product_id 
                 WHERE p.shop_id = ? 
                 ORDER BY p.created_at DESC LIMIT 50`,
                [shopId]
            ),
            // Low stock products
            pool.query(
                `SELECT p.*, i.quantity, i.low_stock_threshold 
                 FROM products p 
                 JOIN inventory i ON p.id = i.product_id 
                 WHERE p.shop_id = ? AND i.quantity <= i.low_stock_threshold 
                 LIMIT 20`,
                [shopId]
            ),
            // Sales analytics
            pool.query(`
                SELECT 
                    COALESCE(SUM(total_amount), 0) as totalSales,
                    COALESCE(SUM(total_amount), 0) as monthlyRevenue,
                    COUNT(*) as totalOrders
                FROM sales 
                WHERE shop_id = ? AND DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            `, [shopId]),
            // Daily Revenue (Last 30 Days)
            pool.query(`
                SELECT DATE(created_at) as date, COALESCE(SUM(total_amount), 0) as revenue
                FROM sales
                WHERE shop_id = ? AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                GROUP BY DATE(created_at)
                ORDER BY date ASC
            `, [shopId]),
            // Top Products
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
            // Staff (only for shop owners)
            role === 'Shop Owner'
                ? pool.query('SELECT id, name, email, role_id, status FROM users WHERE shop_id = ? AND id != ?', [shopId, userId])
                : Promise.resolve([[]]),
            // Shop details (only for shop owners)
            role === 'Shop Owner'
                ? pool.query('SELECT * FROM shops WHERE id = ?', [shopId])
                : Promise.resolve([[]]),
            // Latest broadcasts
            pool.query('SELECT * FROM broadcasts ORDER BY sent_at DESC LIMIT 5')
        ]);

        const analytics = {
            ...statsResult[0][0],
            dailyRevenue: dailyRevenueResult[0].map(r => ({
                date: new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                revenue: parseFloat(r.revenue)
            })),
            topProducts: topProductsResult[0]
        };

        res.json({
            success: true,
            data: {
                products: productsResult[0],
                lowStock: lowStockResult[0],
                analytics,
                staff: staffResult[0],
                shop: shopResult[0][0] || null,
                broadcasts: broadcastsResult ? broadcastsResult[0] : []
            }
        });
    } catch (error) {
        console.error('Dashboard data error:', error);
        res.status(500).json({ success: false, error: 'Failed to fetch dashboard data' });
    }
});

module.exports = router;
