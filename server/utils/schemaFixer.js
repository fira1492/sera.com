const { pool } = require('../config/db');

const fixSchema = async () => {
    const isPostgres = !!process.env.DATABASE_URL;
    console.log(`🔧 Running Schema Fixer (Self-Healing) for ${isPostgres ? 'PostgreSQL' : 'MySQL'}...`);

    const runQuery = async (query, params = [], label = '') => {
        try {
            await pool.query(query, params);
            if (label) console.log(`  ✅ ${label}`);
        } catch (e) {
            // Only log if it's NOT a "duplicate column" or "already exists" error
            if (!e.message.includes('already exists') &&
                !e.message.includes('duplicate') &&
                !e.message.includes('Duplicate')) {
                console.error(`  ❌ Failed: ${label || 'Query'} - ${e.message}`);
            }
        }
    };

    try {
        if (isPostgres) {
            // Core Tables
            await runQuery(`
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
            `, [], 'Transactions table');

            await runQuery(`
                CREATE TABLE IF NOT EXISTS customers (
                    id SERIAL PRIMARY KEY,
                    shop_id INT NOT NULL,
                    name VARCHAR(100) NOT NULL,
                    phone VARCHAR(20) UNIQUE,
                    email VARCHAR(100),
                    points INT DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `, [], 'Customers table');

            await runQuery(`
                CREATE TABLE IF NOT EXISTS commissions (
                    id SERIAL PRIMARY KEY,
                    agent_id INT NOT NULL,
                    referred_shop_id INT NOT NULL,
                    amount DECIMAL(10, 2) NOT NULL,
                    status VARCHAR(20) DEFAULT 'pending',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `, [], 'Commissions table');

            // Shops Updates
            await runQuery(`ALTER TABLE shops ADD COLUMN IF NOT EXISTS last_payment_date TIMESTAMP`, [], 'Shop last_payment_date');
            await runQuery(`ALTER TABLE shops ADD COLUMN IF NOT EXISTS receipt_header TEXT`, [], 'Shop receipt_header');
            await runQuery(`ALTER TABLE shops ADD COLUMN IF NOT EXISTS receipt_footer TEXT`, [], 'Shop receipt_footer');
            await runQuery(`ALTER TABLE shops ADD COLUMN IF NOT EXISTS logo_url TEXT`, [], 'Shop logo_url');

            // Sales Updates
            await runQuery(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS offline_id VARCHAR(255) UNIQUE`, [], 'Sales offline_id');
            await runQuery(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_id INT`, [], 'Sales customer_id');
            await runQuery(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(10, 2) DEFAULT 0`, [], 'Sales discount_amount');
            await runQuery(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS original_total DECIMAL(10, 2) DEFAULT 0`, [], 'Sales original_total');

            // Users Updates (MOST IMPORTANT)
            await runQuery(`ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_code VARCHAR(10)`, [], 'User otp_code');
            await runQuery(`ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_expiry TIMESTAMP`, [], 'User otp_expiry');
            await runQuery(`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20)`, [], 'User phone');
            await runQuery(`ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_account VARCHAR(100)`, [], 'User bank_account');
            await runQuery(`ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code VARCHAR(20)`, [], 'User referral_code');
            await runQuery(`ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by INT`, [], 'User referred_by');
            await runQuery(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active'`, [], 'User status');
            await runQuery(`ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_chat_id VARCHAR(100)`, [], 'User telegram_chat_id');
            await runQuery(`ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_notifications INT DEFAULT 1`, [], 'User telegram_notifications');

            // Product Updates
            await runQuery(`ALTER TABLE products ADD COLUMN IF NOT EXISTS purchase_price DECIMAL(10, 2) DEFAULT 0`, [], 'Product purchase_price');
            await runQuery(`ALTER TABLE products ADD COLUMN IF NOT EXISTS supplier VARCHAR(255)`, [], 'Product supplier');
            await runQuery(`ALTER TABLE sale_items ADD COLUMN IF NOT EXISTS purchase_price DECIMAL(10, 2) DEFAULT 0`, [], 'Sale_items purchase_price');

            // Roles
            const roles = [
                ['Admin', 'Super Administrator'],
                ['Shop Owner', 'Owner of a grocery shop'],
                ['Cashier', 'Staff member handling sales'],
                ['Inventory Manager', 'Staff member managing inventory'],
                ['Agent', 'Partner who refers shops']
            ];
            for (const [name, desc] of roles) {
                await runQuery(`INSERT INTO roles (name, description) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING`, [name, desc], `Role: ${name}`);
            }

        } else {
            // MySQL Logic (Resilient but verbose)
            await runQuery(`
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
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                );
            `, [], 'MySQL Transactions');

            await runQuery('ALTER TABLE shops ADD COLUMN last_payment_date DATETIME NULL', [], 'MySQL Shop payment');
            await runQuery('ALTER TABLE shops ADD COLUMN receipt_header TEXT NULL', [], 'MySQL Shop header');
            await runQuery('ALTER TABLE shops ADD COLUMN receipt_footer TEXT NULL', [], 'MySQL Shop footer');
            await runQuery('ALTER TABLE shops ADD COLUMN logo_url TEXT NULL', [], 'MySQL Shop logo');

            await runQuery('ALTER TABLE sales ADD COLUMN offline_id VARCHAR(255) UNIQUE', [], 'MySQL Sales offline');
            await runQuery('ALTER TABLE users ADD COLUMN telegram_chat_id VARCHAR(100) NULL', [], 'MySQL User telegram_id');
            await runQuery('ALTER TABLE users ADD COLUMN telegram_notifications TINYINT(1) DEFAULT 1', [], 'MySQL User notifications');

            // Add remaining columns for MySQL here if needed...
        }

        console.log('✅ Schema Fixer completed successfully.');

    } catch (error) {
        console.error('❌ Critical Schema Fixer Error:', error.message);
    }
};

module.exports = fixSchema;
