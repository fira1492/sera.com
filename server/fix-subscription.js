const { pool } = require('./config/db');

async function fixSubscription() {
    try {
        // Check user with shop_id 9
        const [users] = await pool.query('SELECT * FROM users WHERE shop_id = 9 LIMIT 1');
        console.log('User:', users[0]);

        const [shops] = await pool.query('SELECT * FROM shops WHERE id = 9');
        console.log('\nShop Before Fix:', shops[0]);

        // Check if there's a successful transaction
        const [transactions] = await pool.query('SELECT * FROM transactions WHERE shop_id = 9 AND status = "success" ORDER BY created_at DESC LIMIT 1');
        console.log('\nSuccessful Transaction:', transactions[0]);

        if (transactions.length > 0) {
            // User has paid, update to active
            const newExpiry = new Date();
            newExpiry.setDate(newExpiry.getDate() + 30);
            const expiryDate = newExpiry.toISOString().split('T')[0];

            await pool.query(
                'UPDATE shops SET subscription_status = "active", subscription_expiry = ? WHERE id = 9',
                [expiryDate]
            );

            console.log('\n✅ Updated to ACTIVE with expiry:', expiryDate);
        } else {
            // No payment, set as trial
            const trialExpiry = new Date();
            trialExpiry.setDate(trialExpiry.getDate() + 14);
            const expiryDate = trialExpiry.toISOString().split('T')[0];

            await pool.query(
                'UPDATE shops SET subscription_status = "trial", subscription_expiry = ? WHERE id = 9',
                [expiryDate]
            );

            console.log('\n✅ Updated to TRIAL with expiry:', expiryDate);
        }

        const [updatedShops] = await pool.query('SELECT * FROM shops WHERE id = 9');
        console.log('\nShop After Fix:', updatedShops[0]);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

fixSubscription();
