const { pool } = require('./config/db');

async function checkSubscription() {
    try {
        console.log('=== CHECKING SUBSCRIPTION STATUS ===\n');

        // Get all shops
        const [shops] = await pool.query('SELECT * FROM shops');

        console.log('All Shops:');
        shops.forEach(shop => {
            console.log({
                id: shop.id,
                name: shop.name,
                subscription_status: shop.subscription_status,
                subscription_expiry: shop.subscription_expiry,
                last_payment_date: shop.last_payment_date
            });
        });

        console.log('\n=== TRANSACTIONS ===\n');
        const [transactions] = await pool.query('SELECT * FROM transactions ORDER BY created_at DESC LIMIT 5');
        transactions.forEach(tx => {
            console.log({
                tx_ref: tx.tx_ref,
                amount: tx.amount,
                status: tx.status,
                created_at: tx.created_at
            });
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkSubscription();
