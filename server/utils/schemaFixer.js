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
                await pool.query(`ALTER TABLE shops ADD COLUMN IF NOT EXISTS receipt_header TEXT`);
                await pool.query(`ALTER TABLE shops ADD COLUMN IF NOT EXISTS receipt_footer TEXT`);
                await pool.query(`ALTER TABLE shops ADD COLUMN IF NOT EXISTS logo_url TEXT`);
            } catch (e) { console.log('Shop column checks: ' + e.message); }

            // Fix: Add offline_id to sales for idempotency
            try {
                await pool.query(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS offline_id VARCHAR(255) UNIQUE`);
                await pool.query(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_id INT`);
                await pool.query(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(10, 2) DEFAULT 0`);
                await pool.query(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS original_total DECIMAL(10, 2) DEFAULT 0`);
            } catch (e) { console.log('Sales column checks: ' + e.message); }

            // CUSTOMERS Table
            await pool.query(`
                CREATE TABLE IF NOT EXISTS customers (
                    id SERIAL PRIMARY KEY,
                    shop_id INT NOT NULL,
                    name VARCHAR(100) NOT NULL,
                    phone VARCHAR(20) UNIQUE,
                    email VARCHAR(100),
                    points INT DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `);

            // NEW: Ensure Users table has all columns (OTP, Agents, etc)
            try {
                await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_code VARCHAR(10)`);
                await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_expiry TIMESTAMP`);
                await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20)`);
                await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_account VARCHAR(100)`);
                await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code VARCHAR(20)`);
                await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by INT`);
                await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active'`);
                await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_chat_id VARCHAR(100)`);
                await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_notifications INT DEFAULT 1`);
            } catch (e) { console.log('Users column checks: ' + e.message); }

            // NEW: Ensure Commissions table exists for Agent tracking
            await pool.query(`
                CREATE TABLE IF NOT EXISTS commissions (
                    id SERIAL PRIMARY KEY,
                    agent_id INT NOT NULL,
                    referred_shop_id INT NOT NULL,
                    amount DECIMAL(10, 2) NOT NULL,
                    status VARCHAR(20) DEFAULT 'pending',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `);

            // Agression Fix: Ensure the specific column exists even if table was created differently before
            try {
                await pool.query(`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS referred_shop_id INT`);
                await pool.query(`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS agent_id INT`);
                await pool.query(`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'pending'`);
                await pool.query(`ALTER TABLE commissions ADD COLUMN IF NOT EXISTS payment_date TIMESTAMP`);
            } catch (e) { console.log('Commissions column sync: ' + e.message); }

            // PROFIT ANALYTICS: Add purchase_price to sale_items and products
            try {
                await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS purchase_price DECIMAL(10, 2) DEFAULT 0`);
                await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS supplier VARCHAR(255)`);
                await pool.query(`ALTER TABLE sale_items ADD COLUMN IF NOT EXISTS purchase_price DECIMAL(10, 2) DEFAULT 0`);
            } catch (e) { console.log('Profit analytics column sync: ' + e.message); }

            // BROADCASTS Update
            try {
                await pool.query(`ALTER TABLE broadcasts ADD COLUMN IF NOT EXISTS target_role VARCHAR(50) DEFAULT 'All'`);
            } catch (e) { console.log('Broadcasts column sync: ' + e.message); }

            // Ensure essential roles exist
            try {
                const roles = [
                    ['Admin', 'Super Administrator'],
                    ['Shop Owner', 'Owner of a grocery shop'],
                    ['Cashier', 'Staff member handling sales'],
                    ['Inventory Manager', 'Staff member managing inventory'],
                    ['Agent', 'Partner who refers shops']
                ];
                for (const [name, desc] of roles) {
                    await pool.query(`INSERT INTO roles (name, description) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING`, [name, desc]);
                }
            } catch (e) { console.log('Roles check: ' + e.message); }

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
                await pool.query(`ALTER TABLE shops ADD COLUMN receipt_header TEXT NULL`);
                await pool.query(`ALTER TABLE shops ADD COLUMN receipt_footer TEXT NULL`);
                await pool.query(`ALTER TABLE shops ADD COLUMN logo_url TEXT NULL`);
            } catch (e) {
                // Ignore "start with Duplicate column" error
            }

            try {
                await pool.query(`ALTER TABLE sales ADD COLUMN offline_id VARCHAR(255) UNIQUE`);
                await pool.query(`ALTER TABLE sales ADD COLUMN customer_id INT NULL`);
                await pool.query(`ALTER TABLE sales ADD COLUMN discount_amount DECIMAL(10, 2) DEFAULT 0`);
                await pool.query(`ALTER TABLE sales ADD COLUMN original_total DECIMAL(10, 2) DEFAULT 0`);
            } catch (e) {
                // Ignore duplicate column
            }

            // CUSTOMERS Table
            await pool.query(`
                CREATE TABLE IF NOT EXISTS customers (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    shop_id INT NOT NULL,
                    name VARCHAR(100) NOT NULL,
                    phone VARCHAR(20) UNIQUE,
                    email VARCHAR(100),
                    points INT DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
                );
            `);

            // NEW: Ensure Users table has all columns for MySQL
            const mysqlUserCols = [
                'ALTER TABLE users ADD COLUMN otp_code VARCHAR(10) NULL',
                'ALTER TABLE users ADD COLUMN otp_expiry DATETIME NULL',
                'ALTER TABLE users ADD COLUMN phone VARCHAR(20) NULL',
                'ALTER TABLE users ADD COLUMN bank_account VARCHAR(100) NULL',
                'ALTER TABLE users ADD COLUMN referral_code VARCHAR(20) NULL',
                'ALTER TABLE users ADD COLUMN referred_by INT NULL',
                'ALTER TABLE users ADD COLUMN status VARCHAR(20) DEFAULT \'active\'',
                'ALTER TABLE users ADD COLUMN telegram_chat_id VARCHAR(100) NULL',
                'ALTER TABLE users ADD COLUMN telegram_notifications TINYINT(1) DEFAULT 1'
            ];
            for (const colQuery of mysqlUserCols) {
                try { await pool.query(colQuery); } catch (e) { /* ignore duplicate */ }
            }

            // NEW: Ensure Commissions table exists for MySQL
            await pool.query(`
                CREATE TABLE IF NOT EXISTS commissions (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    agent_id INT NOT NULL,
                    referred_shop_id INT NOT NULL,
                    amount DECIMAL(10, 2) NOT NULL,
                    status ENUM('pending', 'paid') DEFAULT 'pending',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    FOREIGN KEY (agent_id) REFERENCES users(id),
                    FOREIGN KEY (referred_shop_id) REFERENCES shops(id)
                );
            `);

            try {
                await pool.query(`ALTER TABLE broadcasts ADD COLUMN target_role VARCHAR(50) DEFAULT 'All'`);
            } catch (e) { /* ignore */ }

            try {
                await pool.query(`ALTER TABLE products ADD COLUMN purchase_price DECIMAL(10, 2) DEFAULT 0`);
                await pool.query(`ALTER TABLE products ADD COLUMN supplier VARCHAR(255)`);
                await pool.query(`ALTER TABLE sale_items ADD COLUMN purchase_price DECIMAL(10, 2) DEFAULT 0`);
            } catch (e) { /* ignore */ }

            // Ensure essential roles exist for MySQL
            try {
                const mysqlRoles = [
                    ['Admin', 'Super Administrator'],
                    ['Shop Owner', 'Owner of a grocery shop'],
                    ['Cashier', 'Staff member handling sales'],
                    ['Inventory Manager', 'Staff member managing inventory'],
                    ['Agent', 'Partner who refers shops']
                ];
                for (const [name, desc] of mysqlRoles) {
                    await pool.query(`INSERT IGNORE INTO roles (name, description) VALUES (?, ?)`, [name, desc]);
                }
            } catch (e) { /* ignore */ }
        }

        console.log('✅ Schema Fixer completed: transactions and commissions tables ensured.');

    } catch (error) {
        console.error('❌ Schema Fixer Failed:', error.message);
    }
};

module.exports = fixSchema;
