const cron = require('node-cron');
const db = require('../config/db');
const {
    sendDailySalesReport,
    sendWeeklySalesReport,
    sendMonthlySalesReport
} = require('./telegramBot');

// Function to fetch stats for a specific shop and period
const getShopStats = async (shopId, days) => {
    try {
        const whereClause = shopId ? 'WHERE shop_id = ?' : 'WHERE 1=1';
        const params = shopId ? [shopId, days] : [days];

        const query1Params = shopId ? [days, shopId, days] : [days, days];

        const [revenueData] = await db.pool.query(
            `SELECT (COALESCE(SUM(total_amount), 0) - COALESCE((SELECT SUM(refund_amount) FROM returns WHERE ${shopId ? 'shop_id = s.shop_id' : '1=1'} AND sale_id IS NULL AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)), 0)) as revenue, 
             COUNT(*) as orders 
             FROM sales s
             ${whereClause} AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
            query1Params
        );

        const [itemData] = await db.pool.query(
            `SELECT (COALESCE(SUM(si.quantity), 0) - COALESCE((SELECT SUM(quantity) FROM returns WHERE ${shopId ? 'shop_id = s.shop_id' : '1=1'} AND sale_id IS NULL AND created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)), 0)) as itemsSold
             FROM sale_items si
             JOIN sales s ON si.sale_id = s.id
             ${shopId ? 'WHERE s.shop_id = ?' : 'WHERE 1=1'} AND s.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
            query1Params
        );

        const [topProductData] = await db.pool.query(
            `SELECT p.name, SUM(si.quantity) as total_sold
             FROM sale_items si
             JOIN products p ON si.product_id = p.id
             JOIN sales s ON si.sale_id = s.id
             ${shopId ? 'WHERE s.shop_id = ?' : 'WHERE 1=1'} AND s.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY p.id, p.name
             ORDER BY total_sold DESC
             LIMIT 1`,
            params
        );

        return {
            revenue: parseFloat(revenueData[0]?.revenue || 0),
            orders: revenueData[0]?.orders || 0,
            itemsSold: parseFloat(itemData[0]?.itemsSold || 0),
            topProduct: topProductData[0]?.name || 'N/A',
            isGlobal: !shopId
        };
    } catch (error) {
        console.error(`Error fetching stats for shop ${shopId}:`, error);
        return null;
    }
};

const scheduleReports = () => {
    // 1. Daily Report at 9:00 PM (21:00)
    cron.schedule('0 21 * * *', async () => {
        console.log('⏰ Running Daily Reports...');
        const [shops] = await db.pool.query(
            'SELECT u.shop_id, u.telegram_chat_id FROM users u JOIN roles r ON u.role_id = r.id WHERE u.telegram_chat_id IS NOT NULL AND u.telegram_notifications = 1 AND r.name IN ("Shop Owner", "Admin")'
        );

        for (const shop of shops) {
            const stats = await getShopStats(shop.shop_id, 1);
            if (stats) {
                await sendDailySalesReport(shop.telegram_chat_id, stats);
            }
        }
    });

    // 2. Weekly Report every Sunday at 10:00 PM (22:00)
    cron.schedule('0 22 * * 0', async () => {
        console.log('⏰ Running Weekly Reports...');
        const [shops] = await db.pool.query(
            'SELECT u.shop_id, u.telegram_chat_id FROM users u JOIN roles r ON u.role_id = r.id WHERE u.telegram_chat_id IS NOT NULL AND u.telegram_notifications = 1 AND r.name IN ("Shop Owner", "Admin")'
        );

        for (const shop of shops) {
            const stats = await getShopStats(shop.shop_id, 7);
            if (stats) {
                await sendWeeklySalesReport(shop.telegram_chat_id, stats);
            }
        }
    });

    // 3. Monthly Report on the 1st of every month at 9:30 AM
    cron.schedule('30 9 1 * *', async () => {
        console.log('⏰ Running Monthly Reports...');
        const [shops] = await db.pool.query(
            'SELECT u.shop_id, u.telegram_chat_id FROM users u JOIN roles r ON u.role_id = r.id WHERE u.telegram_chat_id IS NOT NULL AND u.telegram_notifications = 1 AND r.name IN ("Shop Owner", "Admin")'
        );

        for (const shop of shops) {
            const stats = await getShopStats(shop.shop_id, 30);
            if (stats) {
                await sendMonthlySalesReport(shop.telegram_chat_id, stats);
            }
        }
    });

    console.log('📅 Telegram Report Schedules Initialized');
};

module.exports = { scheduleReports, getShopStats };
