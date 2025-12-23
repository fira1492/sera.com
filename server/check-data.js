const { pool } = require('./config/db');

async function checkData() {
    try {
        console.log('=== Checking Database Tables ===\n');

        // Check if transactions table exists
        const [tables] = await pool.query("SHOW TABLES LIKE 'transactions'");
        console.log('Transactions table exists:', tables.length > 0);

        if (tables.length > 0) {
            const [count] = await pool.query('SELECT COUNT(*) as count FROM transactions');
            console.log('Transaction count:', count[0].count);

            if (count[0].count > 0) {
                const [sample] = await pool.query('SELECT * FROM transactions LIMIT 5');
                console.log('\nSample transactions:');
                console.table(sample);
            }
        }

        // Check shops
        const [shops] = await pool.query('SELECT COUNT(*) as count FROM shops');
        console.log('\nShops count:', shops[0].count);

        const [paidShops] = await pool.query("SELECT COUNT(*) as count FROM shops WHERE subscription_status = 'paid'");
        console.log('Paid shops:', paidShops[0].count);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

checkData();
