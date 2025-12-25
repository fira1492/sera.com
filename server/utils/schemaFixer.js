const { pool } = require('../config/db');

const fixSchema = async () => {
    try {
        const isPostgres = !!process.env.DATABASE_URL;
        console.log('🔧 Running Schema Fixer (Self-Healing)...');

        if (isPostgres) {
            // PostgreSQL: Create transactions table
            await pool.query(`
                CREATE TABLE IF NOT EXISTS transactions (
                    id SERIAL PRIMARY KEY,
                    user_id INT NOT NULL,
                    shop_id INT NOT NULL,
                    tx_ref VARCHAR(255) NOT NULL UNIQUE,
                    amount DECIMAL(10, 2) NOT NULL,
                    currency VARCHAR(10) DEFAULT 'ETB',
                    status VARCHAR(20) DEFAULT 'pending',
                    payment_method VARCHAR(50) DEFAULT 'chapa',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `);
            // Add Foreign Keys if they don't exist (Ignoring for simplicity as CREATE TABLE assumes them or we add them later)
            // Ideally we add constraints but IF NOT EXISTS handles table creation.

            // Fix: Add last_payment_date to shops if missing
            try {
                await pool.query(`ALTER TABLE shops ADD COLUMN IF NOT EXISTS last_payment_date TIMESTAMP`);
            } catch (e) { console.log('Column checks: ' + e.message); }

            // Fix: Add offline_id to sales for idempotency
            try {
                await pool.query(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS offline_id VARCHAR(255) UNIQUE`);
            } catch (e) { console.log('Sales column checks: ' + e.message); }

        } else {
            // MySQL: Create transactions table
            await pool.query(`
                CREATE TABLE IF NOT EXISTS transactions (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    user_id INT NOT NULL,
                    shop_id INT NOT NULL,
                    tx_ref VARCHAR(255) NOT NULL UNIQUE,
                    amount DECIMAL(10, 2) NOT NULL,
                    currency VARCHAR(10) DEFAULT 'ETB',
                    status ENUM('pending', 'success', 'failed') DEFAULT 'pending',
                    payment_method VARCHAR(50) DEFAULT 'chapa',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users(id),
                    FOREIGN KEY (shop_id) REFERENCES shops(id)
                );
            `);

            try {
                // MySQL ADD COLUMN is quirky with IF NOT EXISTS (requires procedure). 
                // We just try and catch.
                await pool.query(`ALTER TABLE shops ADD COLUMN last_payment_date DATETIME NULL`);
            } catch (e) {
                // Ignore "start with Duplicate column" error
            }

            try {
                await pool.query(`ALTER TABLE sales ADD COLUMN offline_id VARCHAR(255) UNIQUE`);
            } catch (e) {
                // Ignore duplicate column
            }
        }

        console.log('✅ Schema Fixer completed: transactions table ensured.');

    } catch (error) {
        console.error('❌ Schema Fixer Failed:', error.message);
    }
};

module.exports = fixSchema;
