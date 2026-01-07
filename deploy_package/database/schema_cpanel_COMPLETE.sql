-- ========================================
-- SERA INVENTORY - COMPLETE SCHEMA (cPanel Compatible)
-- All 15 Tables Included
-- ========================================
-- IMPORTANT: Create database via cPanel MySQL Databases FIRST!
-- Then import this file in phpMyAdmin
-- ========================================

-- 1. ROLES TABLE
CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default roles
INSERT INTO roles (name, description) VALUES 
('Admin', 'Super Administrator with full access'),
('Shop Owner', 'Owner of a grocery shop'),
('Cashier', 'Staff member handling sales'),
('Inventory Manager', 'Staff member managing inventory'),
('Agent', 'Partner who refers new shop owners for commission');

-- 2. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    shop_id INT DEFAULT NULL,
    status ENUM('active', 'inactive', 'banned') DEFAULT 'active',
    otp_code VARCHAR(10) DEFAULT NULL,
    otp_expiry DATETIME DEFAULT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    bank_account VARCHAR(100) DEFAULT NULL,
    referral_code VARCHAR(20) DEFAULT NULL,
    referred_by INT DEFAULT NULL,
    telegram_chat_id VARCHAR(100) DEFAULT NULL,
    telegram_notifications TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id),
    INDEX idx_email (email),
    INDEX idx_otp (otp_code, otp_expiry),
    INDEX idx_telegram (telegram_chat_id)
);

-- 3. SHOPS TABLE
CREATE TABLE IF NOT EXISTS shops (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    owner_id INT NOT NULL,
    subscription_status ENUM('free', 'trial', 'paid', 'expired') DEFAULT 'free',
    subscription_plan ENUM('monthly', 'yearly') DEFAULT 'monthly',
    subscription_expiry DATE DEFAULT NULL,
    last_payment_date DATETIME DEFAULT NULL,
    receipt_header TEXT DEFAULT NULL,
    receipt_footer TEXT DEFAULT NULL,
    logo_url TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Add foreign key to users table for shop_id
ALTER TABLE users ADD FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE SET NULL;

-- 4. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    shop_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    purchase_price DECIMAL(10, 2) DEFAULT 0.00,
    supplier VARCHAR(150) DEFAULT NULL,
    barcode VARCHAR(100) DEFAULT NULL,
    image_url VARCHAR(255) DEFAULT NULL,
    description TEXT,
    expiry_date DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    INDEX idx_shop_category (shop_id, category),
    INDEX idx_barcode (barcode)
);

-- 5. INVENTORY TABLE
CREATE TABLE IF NOT EXISTS inventory (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    low_stock_threshold INT DEFAULT 10,
    expiry_date DATE DEFAULT NULL,
    last_restocked TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_low_stock (quantity, low_stock_threshold),
    INDEX idx_expiry (expiry_date)
);

-- 6. SALES TABLE
CREATE TABLE IF NOT EXISTS sales (
    id INT PRIMARY KEY AUTO_INCREMENT,
    shop_id INT NOT NULL,
    staff_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    original_total DECIMAL(10, 2) DEFAULT 0.00,
    payment_method ENUM('cash', 'card', 'mobile_money') DEFAULT 'cash',
    customer_name VARCHAR(100) DEFAULT NULL,
    customer_phone VARCHAR(20) DEFAULT NULL,
    offline_id VARCHAR(255) DEFAULT NULL UNIQUE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES users(id),
    INDEX idx_shop_date (shop_id, created_at),
    INDEX idx_date (created_at)
);

-- 7. SALE ITEMS TABLE
CREATE TABLE IF NOT EXISTS sale_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sale_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price_at_sale DECIMAL(10, 2) NOT NULL,
    purchase_price DECIMAL(10, 2) DEFAULT 0.00,
    FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id),
    INDEX idx_sale (sale_id)
);

-- 8. RETURNS TABLE
CREATE TABLE IF NOT EXISTS returns (
    id INT PRIMARY KEY AUTO_INCREMENT,
    shop_id INT NOT NULL,
    sale_id INT DEFAULT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    refund_amount DECIMAL(10, 2) DEFAULT 0.00,
    reason TEXT,
    `condition` VARCHAR(50) DEFAULT 'restockable',
    status VARCHAR(20) DEFAULT 'completed',
    processed_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    FOREIGN KEY (sale_id) REFERENCES sales(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (processed_by) REFERENCES users(id),
    INDEX idx_shop_date (shop_id, created_at)
);

-- 9. TRANSACTIONS TABLE (Payment History)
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
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    INDEX idx_tx_ref (tx_ref),
    INDEX idx_user_shop (user_id, shop_id),
    INDEX idx_status (status)
);

-- 10. COMMISSIONS TABLE
CREATE TABLE IF NOT EXISTS commissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    agent_id INT NOT NULL,
    referred_shop_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
    paid_at DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (referred_shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    INDEX idx_agent_status (agent_id, status)
);

-- 11. CUSTOMERS TABLE
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shop_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) UNIQUE,
    email VARCHAR(100),
    points INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    INDEX idx_shop (shop_id),
    INDEX idx_phone (phone)
);

-- 12. BROADCASTS TABLE
CREATE TABLE IF NOT EXISTS broadcasts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    message TEXT NOT NULL,
    type ENUM('info', 'warning', 'maintenance') DEFAULT 'info',
    target_role VARCHAR(50) DEFAULT 'All',
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_date (sent_at)
);

-- 13. SETTINGS TABLE
CREATE TABLE IF NOT EXISTS settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT INTO settings (setting_key, setting_value) VALUES 
('payment_required', 'false'),
('trial_days', '30'),
('monthly_price', '500'),
('yearly_price', '5000'),
('agent_system_enabled', 'true');

-- 14. ACTIVITY LOGS TABLE
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT DEFAULT NULL,
    action VARCHAR(100) NOT NULL,
    description TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_date (user_id, created_at),
    INDEX idx_date (created_at)
);

-- 15. TELEGRAM SETTINGS TABLE
CREATE TABLE IF NOT EXISTS telegram_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default telegram settings
INSERT INTO telegram_settings (setting_key, setting_value) VALUES
('low_stock_notifications', 'true'),
('order_notifications', 'true'),
('daily_reports', 'true'),
('daily_report_time', '18:00');

-- ========================================
-- TABLES SUMMARY:
-- ========================================
-- 1.  roles                  - User roles (Admin, Shop Owner, Cashier, etc.)
-- 2.  users                  - User accounts with authentication
-- 3.  shops                  - Shop information and subscriptions
-- 4.  products               - Product catalog
-- 5.  inventory              - Stock levels and tracking
-- 6.  sales                  - Sales transactions
-- 7.  sale_items             - Line items for each sale
-- 8.  returns                - Product returns and refunds
-- 9.  transactions           - Payment history (Chapa)
-- 10. commissions            - Agent referral commissions
-- 11. customers              - Customer database with loyalty points
-- 12. broadcasts             - System-wide announcements
-- 13. settings               - Application settings
-- 14. activity_logs          - User activity audit trail
-- 15. telegram_settings      - Telegram bot configuration
-- ========================================
-- TOTAL: 15 TABLES
-- ========================================

-- ========================================
-- NEXT STEP: Create admin user
-- ========================================
-- Run the CREATE_ADMIN_USER.sql file after this
-- Or use the SQL in that file to create your admin account
-- ========================================
