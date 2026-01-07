const { pool } = require('../config/db');

// Smart Inventory Forecasting
exports.getInventoryForecast = async (req, res) => {
    try {
        const shopId = req.user.shop_id;

        // Get sales data for the last 14 days per product
        const [salesData] = await pool.query(`
            SELECT 
                p.id,
                p.name,
                i.quantity as current_stock,
                i.low_stock_threshold,
                COALESCE(SUM(si.quantity), 0) as total_sold_14d,
                COUNT(DISTINCT DATE(s.created_at)) as active_days
            FROM products p
            LEFT JOIN inventory i ON p.id = i.product_id
            LEFT JOIN sale_items si ON p.id = si.product_id
            LEFT JOIN sales s ON si.sale_id = s.id AND s.created_at >= DATE_SUB(NOW(), INTERVAL 14 DAY)
            WHERE p.shop_id = ?
            GROUP BY p.id, p.name, i.quantity, i.low_stock_threshold
            HAVING i.quantity > 0
        `, [shopId]);

        const forecasts = salesData.map(product => {
            const activeDays = product.active_days || 1;
            const dailyAverage = product.total_sold_14d / 14; // Simple average over 14 days
            const daysUntilEmpty = dailyAverage > 0 ? Math.floor(product.current_stock / dailyAverage) : 999;

            let alertLevel = 'good';
            let message = `Stock sufficient for ${daysUntilEmpty}+ days`;

            if (daysUntilEmpty <= 3) {
                alertLevel = 'critical';
                message = `⚠️ Will run out in ${daysUntilEmpty} days!`;
            } else if (daysUntilEmpty <= 7) {
                alertLevel = 'warning';
                message = `⚡ Will run out in ${daysUntilEmpty} days`;
            } else if (daysUntilEmpty <= 14) {
                alertLevel = 'caution';
                message = `Stock good for ${daysUntilEmpty} days`;
            }

            return {
                product_id: product.id,
                product_name: product.name,
                current_stock: product.current_stock,
                daily_average: parseFloat(dailyAverage.toFixed(2)),
                days_until_empty: daysUntilEmpty,
                alert_level: alertLevel,
                message,
                restock_suggested: daysUntilEmpty <= 7
            };
        });

        // Sort by most urgent first
        forecasts.sort((a, b) => a.days_until_empty - b.days_until_empty);

        res.json({
            success: true,
            forecasts: forecasts.filter(f => f.days_until_empty < 30) // Only show items running out in next 30 days
        });
    } catch (error) {
        console.error('Inventory forecast error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
