const { pool } = require('./config/db');

async function testRevenueAnalytics() {
    try {
        console.log('Testing Revenue Analytics Queries...');

        // 1. Total Revenue
        console.log('Querying Total Revenue...');
        const [totalRevenue] = await pool.query(`
            SELECT COALESCE(SUM(amount), 0) as total
            FROM transactions 
            WHERE status = 'success'
        `);
        console.log('Total Revenue:', totalRevenue[0]);

        // 2. MRR
        console.log('Querying MRR...');
        const [activeSubscriptions] = await pool.query(`
            SELECT COUNT(DISTINCT id) as count
            FROM shops
            WHERE subscription_status = 'paid'
            AND subscription_expiry >= CURDATE()
        `);
        console.log('Active Subscriptions:', activeSubscriptions[0]);

        // 3. Revenue by Month
        console.log('Querying Revenue by Month...');
        const [revenueByMonth] = await pool.query(`
            SELECT 
                DATE_FORMAT(created_at, '%b %Y') as month,
                SUM(amount) as revenue,
                COUNT(*) as transactions
            FROM transactions
            WHERE status = 'success'
            AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
            GROUP BY DATE_FORMAT(created_at, '%Y-%m'), DATE_FORMAT(created_at, '%b %Y')
            ORDER BY DATE_FORMAT(created_at, '%Y-%m') ASC
        `);
        console.log('Revenue by Month count:', revenueByMonth.length);

        // 4. Current vs Last Month
        console.log('Querying Current/Last Month...');
        const [currentMonth] = await pool.query(`
            SELECT COALESCE(SUM(amount), 0) as revenue
            FROM transactions
            WHERE status = 'success'
            AND MONTH(created_at) = MONTH(CURDATE())
            AND YEAR(created_at) = YEAR(CURDATE())
        `);
        const [lastMonth] = await pool.query(`
            SELECT COALESCE(SUM(amount), 0) as revenue
            FROM transactions
            WHERE status = 'success'
            AND MONTH(created_at) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
            AND YEAR(created_at) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
        `);
        console.log('Current Month:', currentMonth[0]);
        console.log('Last Month:', lastMonth[0]);

        // 5. Payment Stats
        console.log('Querying Payment Stats...');
        const [paymentStats] = await pool.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successful,
                SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed
            FROM transactions
        `);
        console.log('Payment Stats:', paymentStats[0]);

        // 6. Revenue by Plan
        console.log('Querying Revenue by Plan...');
        const [revenueByPlan] = await pool.query(`
            SELECT 
                CASE 
                    WHEN amount >= 5000 THEN 'Yearly'
                    ELSE 'Monthly'
                END as plan_type,
                COUNT(*) as count,
                SUM(amount) as total_revenue
            FROM transactions
            WHERE status = 'success'
            GROUP BY plan_type
        `);
        console.log('Revenue by Plan:', revenueByPlan);

        // 7. Top Customers
        console.log('Querying Top Customers...');
        const [topCustomers] = await pool.query(`
            SELECT 
                s.name as shop_name,
                u.name as owner_name,
                SUM(t.amount) as total_paid,
                COUNT(t.id) as payment_count
            FROM transactions t
            JOIN shops s ON t.shop_id = s.id
            JOIN users u ON s.owner_id = u.id
            WHERE t.status = 'success'
            GROUP BY t.shop_id, s.name, u.name
            ORDER BY total_paid DESC
            LIMIT 5
        `);
        console.log('Top Customers count:', topCustomers.length);

        console.log('\n--- ALL QUERIES SUCCESSFUL ---');
        process.exit(0);

    } catch (error) {
        console.error('\n--- QUERY FAILED ---');
        console.error('Error Code:', error.code);
        console.error('Error Message:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

testRevenueAnalytics();
