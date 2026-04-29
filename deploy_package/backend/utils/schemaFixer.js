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
            // 1. CRITICAL TABLES FIRST
            console.log('  ⚡ Syncing Returns table structure...');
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

            // 2. USER TABLE AUDIT (Safe Individual Statements)
            console.log('  ⚡ Auditing Users table...');
            const userCols = [
                ['otp_code', 'VARCHAR(10)'],
                ['otp_expiry', 'TIMESTAMP'],
                ['phone', 'VARCHAR(20)'],
                ['bank_account', 'VARCHAR(100)'],
                ['referral_code', 'VARCHAR(20)'],
                ['referred_by', 'INT'],
                ['status', "VARCHAR(20) DEFAULT 'active'"],
                ['telegram_chat_id', 'VARCHAR(100)'],
                ['telegram_notifications', 'INT DEFAULT 1']
            ];
            for (const [col, type] of userCols) {
                await runQuery(`ALTER TABLE users ADD COLUMN IF NOT EXISTS ${col} ${type}`, [], `Col: users.${col}`);
            }

            // 3. SHOPS TABLE AUDIT
            const shopCols = [
                ['last_payment_date', 'TIMESTAMP'],
                ['receipt_header', 'TEXT'],
                ['receipt_footer', 'TEXT'],
                ['logo_url', 'TEXT'],
                ['subscription_status', "VARCHAR(20) DEFAULT 'free'"],
                ['subscription_expiry', 'TIMESTAMP']
            ];
            for (const [col, type] of shopCols) {
                await runQuery(`ALTER TABLE shops ADD COLUMN IF NOT EXISTS ${col} ${type}`, [], `Col: shops.${col}`);
            }

            // 4. PRODUCTS TABLE AUDIT
            const prodCols = [
                ['purchase_price', 'DECIMAL(20, 2) DEFAULT 0'],
                ['supplier', 'VARCHAR(255)'],
                ['barcode', 'VARCHAR(255)'],
                ['description', 'TEXT'],
                ['expiry_date', 'TIMESTAMP']
            ];
            for (const [col, type] of prodCols) {
                await runQuery(`ALTER TABLE products ADD COLUMN IF NOT EXISTS ${col} ${type}`, [], `Col: products.${col}`);
            }

            // 5. SALES TABLE AUDIT
            await runQuery(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS offline_id VARCHAR(255) UNIQUE`, [], 'Col: sales.offline_id');
            await runQuery(`ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_id INT`, [], 'Col: sales.customer_id');

            // Audit Numeric Precisions (Postgres is strict)
            const numericCols = [
                ['products', 'price', 'DECIMAL(20, 2)'],
                ['products', 'purchase_price', 'DECIMAL(20, 2)'],
                ['sales', 'total_amount', 'DECIMAL(20, 2)'],
                ['sales', 'discount_amount', 'DECIMAL(20, 2)'],
                ['sales', 'original_total', 'DECIMAL(20, 2)'],
                ['sale_items', 'price_at_sale', 'DECIMAL(20, 2)'],
                ['sale_items', 'purchase_price', 'DECIMAL(20, 2)'],
                ['returns', 'refund_amount', 'DECIMAL(20, 2)'],
                ['transactions', 'amount', 'DECIMAL(20, 2)'],
                ['commissions', 'amount', 'DECIMAL(20, 2)']
            ];
            for (const [tbl, col, type] of numericCols) {
                // Use USING for explicit casting to handle overflow or type mismatches safely
                await runQuery(`ALTER TABLE ${tbl} ALTER COLUMN ${col} TYPE ${type} USING ${col}::${type}`, [], `Widen: ${tbl}.${col}`);
            }

            // 5a. INVENTORY TABLE AUDIT
            console.log('  ⚡ Auditing Inventory table...');
            const invCols = [
                ['expiry_date', 'TIMESTAMP'],
                ['low_stock_threshold', 'INT DEFAULT 10']
            ];
            for (const [col, type] of invCols) {
                await runQuery(`ALTER TABLE inventory ADD COLUMN IF NOT EXISTS ${col} ${type}`, [], `Col: inventory.${col}`);
            }

            // High-capacity quantities
            const intCols = [
                ['inventory', 'quantity', 'BIGINT'],
                ['sale_items', 'quantity', 'BIGINT'],
                ['returns', 'quantity', 'BIGINT']
            ];
            for (const [tbl, col, type] of intCols) {
                await runQuery(`ALTER TABLE ${tbl} ALTER COLUMN ${col} TYPE ${type}`, [], `Upg: ${tbl}.${col}`);
            }

            // Ensure barcode is VARCHAR (Sometimes mistakenly made numeric which overflows easily)
            await runQuery(`ALTER TABLE products ALTER COLUMN barcode TYPE VARCHAR(255)`, [], 'Ensure: products.barcode is string');

            // 5. OTHER TABLES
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
                ['Agent', 'Partner who refers shops'],
                ['Waiter', 'Staff member for taking orders']
            ];
            for (const [name, desc] of roles) {
                await runQuery(`INSERT INTO roles (name, description) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING`, [name, desc], `Role: ${name}`);
            }

            // Business Type
            await runQuery(`ALTER TABLE shops ADD COLUMN IF NOT EXISTS business_type VARCHAR(50) DEFAULT 'shop'`, [], 'Col: shops.business_type');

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
            await runQuery("ALTER TABLE shops ADD COLUMN business_type ENUM('shop', 'cafe', 'hotel', 'resort', 'wholesaler') DEFAULT 'shop'", [], 'MySQL Shop Business Type');

            await runQuery('ALTER TABLE sales ADD COLUMN offline_id VARCHAR(255) UNIQUE', [], 'MySQL Sales offline');
            await runQuery('ALTER TABLE sales ADD COLUMN original_total DECIMAL(20, 2) DEFAULT 0.00', [], 'MySQL Sales original_total');
            await runQuery('ALTER TABLE sales ADD COLUMN discount_amount DECIMAL(20, 2) DEFAULT 0.00', [], 'MySQL Sales discount_amount');
            await runQuery('ALTER TABLE sales ADD COLUMN customer_id INT NULL', [], 'MySQL Sales customer_id');
            await runQuery('ALTER TABLE users ADD COLUMN telegram_chat_id VARCHAR(100) NULL', [], 'MySQL User telegram_id');
            await runQuery('ALTER TABLE users ADD COLUMN telegram_notifications TINYINT(1) DEFAULT 1', [], 'MySQL User notifications');
            await runQuery('ALTER TABLE users ADD COLUMN otp_code VARCHAR(10) NULL', [], 'MySQL User OTP');
            await runQuery('ALTER TABLE users ADD COLUMN phone VARCHAR(20) NULL', [], 'MySQL User Phone');
            await runQuery('ALTER TABLE users ADD COLUMN status VARCHAR(20) DEFAULT "active"', [], 'MySQL User Status');
            await runQuery("INSERT IGNORE INTO roles (name, description) VALUES ('Waiter', 'Staff member for taking orders')", [], 'MySQL Waiter Role');

            // Inventory & Product updates
            await runQuery('ALTER TABLE inventory ADD COLUMN expiry_date DATETIME NULL', [], 'MySQL Inventory Expiry');
            await runQuery('ALTER TABLE inventory ADD COLUMN low_stock_threshold INT DEFAULT 10', [], 'MySQL Inventory Threshold');
            await runQuery('ALTER TABLE sale_items ADD COLUMN purchase_price DECIMAL(20, 2) DEFAULT 0', [], 'MySQL Sale Items Purchase Price');
            await runQuery('ALTER TABLE products ADD COLUMN purchase_price DECIMAL(20, 2) DEFAULT 0', [], 'MySQL Product Purchase Price');
            await runQuery('ALTER TABLE products ADD COLUMN expiry_date DATETIME NULL', [], 'MySQL Product Expiry');

            // Returns support for Sales table
            await runQuery("ALTER TABLE sales ADD COLUMN status ENUM('completed', 'returned', 'partially_returned') DEFAULT 'completed'", [], 'MySQL Sales status');
            await runQuery("ALTER TABLE sales ADD COLUMN refunded_amount DECIMAL(10, 2) DEFAULT 0.00", [], 'MySQL Sales refunded_amount');
            await runQuery("UPDATE sale_items si JOIN products p ON si.product_id = p.id SET si.purchase_price = p.purchase_price WHERE si.purchase_price = 0", [], 'MySQL Sync purchase_price');
        }

        console.log('✅ Schema Fixer completed successfully.');

    } catch (error) {
        console.error('❌ Critical Schema Fixer Error:', error.message);
    }
};

module.exports = fixSchema;
