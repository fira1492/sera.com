const { pool } = require('./config/db');

async function forceFixSubscription() {
    try {
        console.log('=== FORCING SUBSCRIPTION FIX ===\n');

        // First, check current state
        const [beforeShops] = await pool.query('SELECT id, name, subscription_status, subscription_expiry FROM shops WHERE id = 9');
        console.log('BEFORE:', beforeShops[0]);

        // Force update with proper values
        const newExpiry = new Date();
        newExpiry.setDate(newExpiry.getDate() + 30);
        const expiryDate = newExpiry.toISOString().split('T')[0];

        const [result] = await pool.query(
            "UPDATE shops SET subscription_status = 'active', subscription_expiry = ? WHERE id = 9",
            [expiryDate]
        );

        console.log('\nUpdate result:', result);
        console.log('Affected rows:', result.affectedRows);

        // Verify the update
        const [afterShops] = await pool.query('SELECT id, name, subscription_status, subscription_expiry FROM shops WHERE id = 9');
        console.log('\nAFTER:', afterShops[0]);

        if (afterShops[0].subscription_status === 'active') {
            console.log('\n✅ SUCCESS! Subscription is now ACTIVE');
        } else {
            console.log('\n❌ FAILED! Subscription is still:', afterShops[0].subscription_status);
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

forceFixSubscription();
