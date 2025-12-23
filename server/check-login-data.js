const { pool } = require('./config/db');

async function checkLoginData() {
    try {
        const email = 'melalahailu0@gmail.com';

        // Simulate what login/verifyOTP does
        const [users] = await pool.query(
            `SELECT u.*, r.name as role_name, s.subscription_status, s.subscription_expiry 
             FROM users u 
             JOIN roles r ON u.role_id = r.id 
             LEFT JOIN shops s ON u.shop_id = s.id
             WHERE u.email = ?`,
            [email]
        );

        console.log('=== WHAT LOGIN RETURNS ===\n');
        if (users.length > 0) {
            const user = users[0];
            console.log('Full User Data:', {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role_name,
                shop_id: user.shop_id,
                subscription_status: user.subscription_status,
                subscription_expiry: user.subscription_expiry
            });

            console.log('\nWhat gets sent to frontend:');
            console.log({
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role_name,
                shop_id: user.shop_id,
                subscription_status: user.subscription_status
            });
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkLoginData();
