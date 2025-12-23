const { pool } = require('./config/db');

async function updateToPaid() {
    try {
        const newExpiry = new Date();
        newExpiry.setDate(newExpiry.getDate() + 30);
        const expiryDate = newExpiry.toISOString().split('T')[0];

        await pool.query(
            "UPDATE shops SET subscription_status = 'paid', subscription_expiry = ? WHERE id = 9",
            [expiryDate]
        );

        const [shops] = await pool.query('SELECT id, name, subscription_status, subscription_expiry FROM shops WHERE id = 9');
        console.log('✅ Updated shop:', shops[0]);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

updateToPaid();
