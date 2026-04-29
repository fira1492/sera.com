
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
        // Helper to safely get value regardless of case (MySQL vs Postgres)
        const getVal = (obj, key) => {
            if (!obj) return 0;
            return obj[key] !== undefined ? obj[key] : (obj[key.toLowerCase()] || 0);
        };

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
        const [revenueData] = await db.pool.query(
            `SELECT
                (COALESCE(SUM(total_amount - refunded_amount), 0)) as revenue,
                (SELECT COUNT(*) FROM sales WHERE ${shopId ? 'shop_id = ?' : '1=1'} AND status != 'returned' AND created_at >= ?) as orders 
             FROM sales 
             WHERE ${shopId ? 'shop_id = ?' : '1=1'} AND status != 'returned' AND created_at >= ? `,
            complexParams
        );

        // 2. Items Sold
        const [itemData] = await db.pool.query(
            `SELECT
                (COALESCE(SUM(si.quantity), 0) -
                COALESCE((SELECT SUM(quantity) FROM returns r JOIN sales s ON r.sale_id = s.id WHERE ${shopId ? 'r.shop_id = ?' : '1=1'} AND s.status != 'returned' AND r.created_at >= ?), 0)) as itemsSold
             FROM sale_items si
             JOIN sales s ON si.sale_id = s.id
             WHERE ${shopId ? 's.shop_id = ?' : '1=1'} AND s.status != 'returned' AND s.created_at >= ? `,
            complexParams
        );

        // 3. Top 3 Products (Best Sellers)
        const [topProductsData] = await db.pool.query(
            `SELECT p.name, SUM(si.quantity) as total_sold
             FROM sale_items si
             JOIN products p ON si.product_id = p.id
             JOIN sales s ON si.sale_id = s.id
             WHERE ${shopId ? 's.shop_id = ?' : '1=1'} AND s.created_at >= ?
             GROUP BY p.id, p.name
             ORDER BY total_sold DESC
             LIMIT 3`,
            simpleParams
        );

        // 4. Extended Stats (Total Profit, Total Products, Dead Stock) - Valid only if shopId is present
        let totalProfit = 0;
        let totalProducts = 0;
        let deadStock = 0;
        let expiredCount = 0;
        let expiringSoonCount = 0;
        let expiredItems = [];
        let expiringItems = [];
        let shopName = 'Global System';

        if (shopId) {
            // Get Shop Name
            const [shopInfo] = await db.pool.query('SELECT name FROM shops WHERE id = ?', [shopId]);
            shopName = shopInfo[0] ? shopInfo[0].name : 'Unknown Shop';

            // Total Profit (All Time)
            const [profitData] = await db.pool.query(
                `SELECT 
                    (
                        (SELECT COALESCE(SUM(si.quantity * (si.price_at_sale - COALESCE(si.purchase_price, 0))), 0)
                         FROM sale_items si
                         JOIN sales s ON si.sale_id = s.id
                         WHERE s.shop_id = ? AND s.status != 'returned')
                        -
                        (SELECT COALESCE(SUM(r.quantity * (si.price_at_sale - COALESCE(si.purchase_price, 0))), 0)
                         FROM returns r
                         JOIN sale_items si ON r.sale_id = si.sale_id AND r.product_id = si.product_id
                         JOIN sales s ON r.sale_id = s.id
                         WHERE r.shop_id = ? AND s.status != 'returned')
                    ) as totalProfit`,
                [shopId, shopId]
            );
            totalProfit = parseFloat(getVal(profitData[0], 'totalProfit'));

            // Inventory Stats (Total Products & Dead Stock)
            const [inventoryData] = await db.pool.query(
                `SELECT 
                    (SELECT COUNT(*) FROM products WHERE shop_id = ?) as totalProducts,
                    (SELECT COUNT(*) FROM products p 
                     LEFT JOIN (
                        SELECT distinct product_id 
                        FROM sale_items si 
                        JOIN sales s ON si.sale_id = s.id 
                        WHERE s.shop_id = ? AND s.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                     ) sold ON p.id = sold.product_id 
                     WHERE p.shop_id = ? AND sold.product_id IS NULL) as deadStock
                 FROM (SELECT 1 as dummy) d`,
                [shopId, shopId, shopId]
            );

            totalProducts = getVal(inventoryData[0], 'totalProducts');
            deadStock = getVal(inventoryData[0], 'deadStock');

            // Expiry Stats
            const [expiryData] = await db.pool.query(
                `SELECT p.name, i.expiry_date, i.quantity
                 FROM products p
                 JOIN inventory i ON p.id = i.product_id
                 WHERE p.shop_id = ? AND i.expiry_date IS NOT NULL`,
                [shopId]
            );

            const now = new Date();
            const in7Days = new Date();
            in7Days.setDate(in7Days.getDate() + 7);

            expiryData.forEach(item => {
                const expDate = new Date(item.expiry_date);
                if (expDate < now) {
                    expiredCount++;
                    expiredItems.push(item.name);
                } else if (expDate <= in7Days) {
                    expiringSoonCount++;
                    expiringItems.push(`${item.name} (${expDate.toLocaleDateString()})`);
                }
            });
        }

        return {
            shopName,
            revenue: parseFloat(getVal(revenueData[0], 'revenue')),
            orders: getVal(revenueData[0], 'orders'),
            itemsSold: parseFloat(getVal(itemData[0], 'itemsSold')),
            topProducts: topProductsData || [],
            totalProfit, // All Time
            totalProducts,
            deadStock,
            expiredCount,
            expiringSoonCount,
            expiredItems: expiredItems.slice(0, 5),
            expiringItems: expiringItems.slice(0, 5),
            isGlobal: !shopId
        };
    } catch (error) {
        console.error(`Error fetching stats for shop ${shopId}: `, error);
        return null;
    }
};

const scheduleReports = () => {
    // Helper query to find ALL shops for owners with Telegram enabled
    // This ensures owners of multiple shops get reports for EACH shop, not just their active login shop
    const getReportReceiversQuery = `
        SELECT s.id as shop_id, s.name as shop_name, u.telegram_chat_id, u.name as owner_name 
        FROM shops s 
        JOIN users u ON s.owner_id = u.id 
        WHERE u.telegram_chat_id IS NOT NULL 
        AND u.telegram_notifications = 1 
        AND s.subscription_status IN ('active', 'trial', 'paid') 
    `;

    // 1. Daily Report at 8:30 PM (20:30)
    cron.schedule('30 20 * * *', async () => {
        console.log('⏰ Running Daily Reports...');
        try {
            const [shops] = await db.pool.query(getReportReceiversQuery);

            for (const shop of shops) {
                const stats = await getShopStats(shop.shop_id, 1);
                if (stats) {
                    await sendDailySalesReport(shop.telegram_chat_id, stats);
                }
            }
        } catch (error) {
            console.error('Error running daily reports:', error);
        }
    }, {
        scheduled: true,
        timezone: "Africa/Addis_Ababa"
    });

    // 2. Weekly Report every Sunday at 4:30 PM (16:30)
    cron.schedule('30 16 * * 0', async () => {
        console.log('⏰ Running Weekly Reports...');
        try {
            const [shops] = await db.pool.query(getReportReceiversQuery);

            for (const shop of shops) {
                const stats = await getShopStats(shop.shop_id, 7);
                if (stats) {
                    await sendWeeklySalesReport(shop.telegram_chat_id, stats);
                }
            }
        } catch (error) {
            console.error('Error running weekly reports:', error);
        }
    }, {
        scheduled: true,
        timezone: "Africa/Addis_Ababa"
    });

    // 3. Monthly Report on the 1st of every month at 3:00 PM (15:00)
    cron.schedule('0 15 1 * *', async () => {
        console.log('⏰ Running Monthly Reports...');
        try {
            const [shops] = await db.pool.query(getReportReceiversQuery);

            for (const shop of shops) {
                const stats = await getShopStats(shop.shop_id, 30);
                if (stats) {
                    await sendMonthlySalesReport(shop.telegram_chat_id, stats);
                }
            }
        } catch (error) {
            console.error('Error running monthly reports:', error);
        }
    }, {
        scheduled: true,
        timezone: "Africa/Addis_Ababa"
    });

    // 4. Expiration Alerts at 08:30 AM
    cron.schedule('30 8 * * *', async () => {
        console.log('⏰ Running Expiration Checks...');
        try {
            // Using the same query pattern to ensure we check every shop
            const [shops] = await db.pool.query(getReportReceiversQuery);

            // Calculate dates
            const today = new Date();
            const future = new Date();
            future.setDate(future.getDate() + 7);

            const formattedToday = today.toISOString().split('T')[0];
            const formattedFuture = future.toISOString().split('T')[0];

            for (const shop of shops) {
                const [expiringProducts] = await db.pool.query(
                    `SELECT p.name, i.quantity, i.expiry_date 
                     FROM products p 
                     JOIN inventory i ON p.id = i.product_id 
                     WHERE p.shop_id = ? 
                     AND i.expiry_date IS NOT NULL 
                     AND i.expiry_date <= ? 
                     AND i.expiry_date >= ?`,
                    [shop.shop_id, formattedFuture, formattedToday]
                );

                if (expiringProducts.length > 0) {
                    let message = `⚠️ *EXPIRATION ALERT - ${shop.shop_name.toUpperCase()}* ⚠️\n\nHi ${shop.owner_name}, the following items are expiring soon (next 7 days):\n\n`;

                    expiringProducts.forEach(p => {
                        const date = new Date(p.expiry_date).toLocaleDateString();
                        message += `• *${p.name}* (Qty: ${p.quantity})\n  📅 Exp: ${date}\n\n`;
                    });

                    message += `Please check your dashboard for details.`;

                    await sendCustomNotification(shop.telegram_chat_id, message);
                }
            }
        } catch (error) {
            console.error('Error running expiration checks:', error);
        }
    }, {
        scheduled: true,
        timezone: "Africa/Addis_Ababa"
    });

    console.log('📅 Telegram Report Schedules Initialized');
};

module.exports = { scheduleReports, getShopStats };
