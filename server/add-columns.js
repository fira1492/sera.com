const { pool } = require('./config/db');

async function addColumns() {
    try {
        console.log('Adding subscription_status column...');
        await pool.query("ALTER TABLE shops ADD COLUMN subscription_status VARCHAR(20) DEFAULT 'trial'");
        console.log('✅ Added subscription_status');

        console.log('Adding subscription_expiry column...');
        await pool.query("ALTER TABLE shops ADD COLUMN subscription_expiry DATE");
        console.log('✅ Added subscription_expiry');

        console.log('Adding last_payment_date column...');
        await pool.query("ALTER TABLE shops ADD COLUMN last_payment_date DATETIME");
        console.log('✅ Added last_payment_date');

        console.log('\n✅ All columns added successfully!');
        process.exit(0);
    } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('⚠️ Columns already exist');
            process.exit(0);
        }
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

addColumns();
