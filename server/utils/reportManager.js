
const cron = require('node-cron');
const db = require('../config/db');
const {
    sendDailySalesReport,
    sendWeeklySalesReport,
    sendMonthlySalesReport,
    sendCustomNotification
} = require('./telegramBot');

// Function to fetch stats for a specific shop and period
const getShopStats = async (shopId, days) => {
    try {
        // Calculate date in JS to avoid SQL dialect issues (Postgres vs MySQL)
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        const formattedDate = startDate.toISOString().slice(0, 19).replace('T', ' ');

        // Params for Revenue & Items queries:
        // Subquery: [shopId (if exists), startDate]
        // Main Query: [shopId (if exists), startDate]
        const complexParams = shopId
            ? [shopId, formattedDate, shopId, formattedDate]
            : [formattedDate, formattedDate];

        // Params for Top Product query:
        // [shopId (if exists), startDate]
        const simpleParams = shopId
            ? [shopId, formattedDate]
            : [formattedDate];

        // 1. Revenue & Orders
        // "s" alias is removed/unused in subquery to fix "subquery uses ungrouped column" error
        const [revenueData] = await db.pool.query(
            `SELECT
    (COALESCE(SUM(total_amount), 0) -
        COALESCE((SELECT SUM(refund_amount) FROM returns WHERE ${shopId ? 'shop_id = ?' : '1=1'} AND sale_id IS NULL AND created_at >= ?), 0)) as revenue,
            COUNT(*) as orders 
             FROM sales 
             WHERE ${shopId ? 'shop_id = ?' : '1=1'} AND created_at >= ? `,
            complexParams
        );

        // 2. Items Sold
        const [itemData] = await db.pool.query(
            `SELECT
    (COALESCE(SUM(si.quantity), 0) -
        COALESCE((SELECT SUM(quantity) FROM returns WHERE ${shopId ? 'shop_id = ?' : '1=1'} AND sale_id IS NULL AND created_at >= ?), 0)) as itemsSold
             FROM sale_items si
             JOIN sales s ON si.sale_id = s.id
             WHERE ${shopId ? 's.shop_id = ?' : '1=1'} AND s.created_at >= ? `,
            complexParams
        );

        // 3. Top Product
        const [topProductData] = await db.pool.query(
            `SELECT p.name, SUM(si.quantity) as total_sold
             FROM sale_items si
             JOIN products p ON si.product_id = p.id
             JOIN sales s ON si.sale_id = s.id
             WHERE ${shopId ? 's.shop_id = ?' : '1=1'} AND s.created_at >= ?
    GROUP BY p.id, p.name
             ORDER BY total_sold DESC
             LIMIT 1`,
            simpleParams
        );

        return {
            revenue: parseFloat(revenueData[0]?.revenue || 0),
            orders: revenueData[0]?.orders || 0,
            itemsSold: parseFloat(itemData[0]?.itemsSold || 0),
            topProduct: topProductData[0]?.name || 'N/A',
            isGlobal: !shopId
        };
    } catch (error) {
        console.error(`Error fetching stats for shop ${shopId}: `, error);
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

    // 4. Expiration Alerts at 08:30 AM
    cron.schedule('30 8 * * *', async () => {
        console.log('⏰ Running Expiration Checks...');
        try {
            const [users] = await db.pool.query(
                'SELECT u.shop_id, u.telegram_chat_id, u.name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.telegram_chat_id IS NOT NULL AND u.telegram_notifications = 1 AND r.name IN ("Shop Owner", "Admin")'
            );

            // Calculate dates
            const today = new Date();
            const future = new Date();
            future.setDate(future.getDate() + 7);

            const formattedToday = today.toISOString().split('T')[0];
            const formattedFuture = future.toISOString().split('T')[0];

            for (const user of users) {
                const [expiringProducts] = await db.pool.query(
                    `SELECT p.name, i.quantity, i.expiry_date 
                     FROM products p 
                     JOIN inventory i ON p.id = i.product_id 
                     WHERE p.shop_id = ? 
                     AND i.expiry_date IS NOT NULL 
                     AND i.expiry_date <= ? 
                     AND i.expiry_date >= ?`,
                    [user.shop_id, formattedFuture, formattedToday]
                );

                if (expiringProducts.length > 0) {
                    let message = `⚠️ *Expiration Alert* ⚠️\n\nHi ${user.name}, the following items are expiring soon (next 7 days):\n\n`;

                    expiringProducts.forEach(p => {
                        const date = new Date(p.expiry_date).toLocaleDateString();
                        message += `• *${p.name}* (Qty: ${p.quantity})\n  📅 Exp: ${date}\n\n`;
                    });

                    message += `Please check your dashboard for details.`;

                    await sendCustomNotification(user.telegram_chat_id, message);
                }
            }
        } catch (error) {
            console.error('Error running expiration checks:', error);
        }
    });

    console.log('📅 Telegram Report Schedules Initialized');
};

module.exports = { scheduleReports, getShopStats };
