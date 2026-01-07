const { pool } = require('../config/db');

async function debugDashboardProfit() {
    try {
        const shopId = 1; // You can change this or fetch dynamically if needed

        console.log('🔍 Calculating Profit for Shop ID:', shopId);

        // Get basic sales details
        const [sales] = await pool.query(
            `SELECT id, total_amount, refunded_amount, status FROM sales WHERE shop_id = ? AND status != 'returned' LIMIT 5`,
            [shopId]
        );
        console.table(sales);

        // Run the complex profit query directly
        const [profitResult] = await pool.query(`
             SELECT COALESCE(SUM(
                (si.quantity * (si.price_at_sale - COALESCE(si.purchase_price, 0))) 
                - 
                (COALESCE((SELECT SUM(r.quantity) FROM returns r WHERE r.sale_id = si.sale_id AND r.product_id = si.product_id), 0) * (si.price_at_sale - COALESCE(si.purchase_price, 0)))
            ), 0) as totalProfit
            FROM sale_items si
            JOIN sales s ON si.sale_id = s.id
            WHERE s.shop_id = ? AND s.status != 'returned'
        `, [shopId]);

        console.log('\n💰 Total Profit Calculation Result:', profitResult[0].totalProfit);

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        process.exit();
    }
}

debugDashboardProfit();
