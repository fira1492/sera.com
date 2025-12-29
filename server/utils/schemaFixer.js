const { pool } = require('../config/db');

const fixSchema = async () => {
    const isPostgres = !!process.env.DATABASE_URL;
    console.log(`🔧 Running Schema Fixer (Self-Healing) for ${isPostgres ? 'PostgreSQL' : 'MySQL'}...`);

    const runQuery = async (query, params = [], label = '') => {
        try {
            await pool.query(query, params);
            if (label) console.log(`  ✅ ${label}`);
        } catch (e) {
            if (!e.message.includes('already exists') &&
                !e.message.includes('duplicate') &&
                !e.message.includes('Duplicate')) {
                console.error(`  ❌ Failed: ${label || 'Query'} - ${e.message}`);
            }
        }
    };

    try {
        if (isPostgres) {
            // 1. FAST SINGLE-QUERY UPDATES (PostgreSQL only)
            console.log('  ⚡ Performing fast user table audit...');
            await runQuery(`
                ALTER TABLE users 
                ADD COLUMN IF NOT EXISTS otp_code VARCHAR(10),
                ADD COLUMN IF NOT EXISTS otp_expiry TIMESTAMP,
                ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
                ADD COLUMN IF NOT EXISTS bank_account VARCHAR(100),
                ADD COLUMN IF NOT EXISTS referral_code VARCHAR(20),
                ADD COLUMN IF NOT EXISTS referred_by INT,
                ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active',
                ADD COLUMN IF NOT EXISTS telegram_chat_id VARCHAR(100),
                ADD COLUMN IF NOT EXISTS telegram_notifications INT DEFAULT 1;
            `, [], 'Users table audit');

            console.log('  ⚡ Performing fast shops table audit...');
            await runQuery(`
                ALTER TABLE shops 
                ADD COLUMN IF NOT EXISTS last_payment_date TIMESTAMP,
                ADD COLUMN IF NOT EXISTS receipt_header TEXT,
                ADD COLUMN IF NOT EXISTS receipt_footer TEXT,
                ADD COLUMN IF NOT EXISTS logo_url TEXT;
            `, [], 'Shops table audit');

            console.log('  ⚡ Performing fast sales table audit...');
            await runQuery(`
                ALTER TABLE sales 
                ADD COLUMN IF NOT EXISTS offline_id VARCHAR(255) UNIQUE,
                ADD COLUMN IF NOT EXISTS customer_id INT,
                ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(10, 2) DEFAULT 0,
                ADD COLUMN IF NOT EXISTS original_total DECIMAL(10, 2) DEFAULT 0;
            `, [], 'Sales table audit');

            // 2. CREATE TABLES (Still relatively fast)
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

            await runQuery(`
                CREATE TABLE IF NOT EXISTS returns (
                    id SERIAL PRIMARY KEY,
                    shop_id INT NOT NULL,
                    sale_id INT,
                    product_id INT NOT NULL,
                    quantity INT NOT NULL,
                    refund_amount DECIMAL(10, 2) DEFAULT 0,
                    reason TEXT,
                    "condition" VARCHAR(50) DEFAULT 'restockable',
                    status VARCHAR(20) DEFAULT 'completed',
                    processed_by INT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `, [], 'Returns table');

            await runQuery(`
                CREATE TABLE IF NOT EXISTS broadcasts (
                    id SERIAL PRIMARY KEY,
                    message TEXT NOT NULL,
                    type VARCHAR(20) DEFAULT 'info',
                    target_role VARCHAR(50) DEFAULT 'All',
                    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `, [], 'Broadcasts table');

            await runQuery(`
                CREATE TABLE IF NOT EXISTS settings (
                    id SERIAL PRIMARY KEY,
                    setting_key VARCHAR(100) UNIQUE NOT NULL,
                    setting_value TEXT,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `, [], 'Settings table');

            // Default Settings
            await runQuery(`INSERT INTO settings (setting_key, setting_value) VALUES ('payment_required', 'false') ON CONFLICT (setting_key) DO NOTHING`, [], 'Setting: payment_required');
            await runQuery(`INSERT INTO settings (setting_key, setting_value) VALUES ('agent_system_enabled', 'true') ON CONFLICT (setting_key) DO NOTHING`, [], 'Setting: agent_system_enabled');

            // 3. ROLES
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
            // MySQL Logic - Keep it as is for now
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

            await runQuery(`
                CREATE TABLE IF NOT EXISTS broadcasts (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    message TEXT NOT NULL,
                    type VARCHAR(20) DEFAULT 'info',
                    target_role VARCHAR(50) DEFAULT 'All',
                    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `, [], 'MySQL Broadcasts');

            await runQuery(`
                CREATE TABLE IF NOT EXISTS settings (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    setting_key VARCHAR(100) UNIQUE NOT NULL,
                    setting_value TEXT,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                );
            `, [], 'MySQL Settings');

            await runQuery(`
                CREATE TABLE IF NOT EXISTS customers (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    shop_id INT NOT NULL,
                    name VARCHAR(100) NOT NULL,
                    phone VARCHAR(20) UNIQUE,
                    email VARCHAR(100),
                    points INT DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `, [], 'MySQL Customers');

            await runQuery(`
                CREATE TABLE IF NOT EXISTS commissions (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    agent_id INT NOT NULL,
                    referred_shop_id INT NOT NULL,
                    amount DECIMAL(10, 2) NOT NULL,
                    status VARCHAR(20) DEFAULT 'pending',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `, [], 'MySQL Commissions');

            await runQuery(`
                CREATE TABLE IF NOT EXISTS returns (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    shop_id INT NOT NULL,
                    sale_id INT,
                    product_id INT NOT NULL,
                    quantity INT NOT NULL,
                    refund_amount DECIMAL(10, 2) DEFAULT 0,
                    reason TEXT,
                    \`condition\` VARCHAR(50) DEFAULT 'restockable',
                    status VARCHAR(20) DEFAULT 'completed',
                    processed_by INT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `, [], 'MySQL Returns');

            await runQuery("INSERT IGNORE INTO settings (setting_key, setting_value) VALUES ('payment_required', 'false')", [], 'MySQL Setting: payment_required');
            await runQuery("INSERT IGNORE INTO settings (setting_key, setting_value) VALUES ('agent_system_enabled', 'true')", [], 'MySQL Setting: agent_system_enabled');

            await runQuery('ALTER TABLE shops ADD COLUMN last_payment_date DATETIME NULL', [], 'MySQL Shop payment');
            await runQuery('ALTER TABLE shops ADD COLUMN receipt_header TEXT NULL', [], 'MySQL Shop header');
            await runQuery('ALTER TABLE shops ADD COLUMN receipt_footer TEXT NULL', [], 'MySQL Shop footer');
            await runQuery('ALTER TABLE shops ADD COLUMN logo_url TEXT NULL', [], 'MySQL Shop logo');

            await runQuery('ALTER TABLE sales ADD COLUMN offline_id VARCHAR(255) UNIQUE', [], 'MySQL Sales offline');
            await runQuery('ALTER TABLE users ADD COLUMN telegram_chat_id VARCHAR(100) NULL', [], 'MySQL User telegram_id');
            await runQuery('ALTER TABLE users ADD COLUMN telegram_notifications TINYINT(1) DEFAULT 1', [], 'MySQL User notifications');
            await runQuery('ALTER TABLE users ADD COLUMN otp_code VARCHAR(10) NULL', [], 'MySQL User OTP');
            await runQuery('ALTER TABLE users ADD COLUMN phone VARCHAR(20) NULL', [], 'MySQL User Phone');
            await runQuery('ALTER TABLE users ADD COLUMN status VARCHAR(20) DEFAULT "active"', [], 'MySQL User Status');
        }

        console.log('✅ Schema Fixer completed successfully.');

    } catch (error) {
        console.error('❌ Critical Schema Fixer Error:', error.message);
    }
};

module.exports = fixSchema;
