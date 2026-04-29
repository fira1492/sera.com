-- Sera Inventory Management System Database Schema
-- Drop existing database if exists and create new one
DROP DATABASE IF EXISTS sera_inventory;
CREATE DATABASE sera_inventory CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sera_inventory;

-- Roles Table
CREATE TABLE roles (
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
('Inventory Manager', 'Staff member managing inventory');

-- Users Table
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role_id INT NOT NULL,
    shop_id INT DEFAULT NULL,
    status ENUM('active', 'inactive', 'banned') DEFAULT 'active',
    telegram_chat_id VARCHAR(255) DEFAULT NULL,
    telegram_notifications_enabled BOOLEAN DEFAULT FALSE,
    otp_code VARCHAR(10) DEFAULT NULL,
    otp_expiry TIMESTAMP NULL DEFAULT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- Shops Table
CREATE TABLE shops (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    owner_id INT NOT NULL,
    subscription_status ENUM('free', 'trial', 'paid', 'expired') DEFAULT 'free',
    subscription_expiry DATE DEFAULT NULL,
    logo_url TEXT DEFAULT NULL,
    receipt_header TEXT DEFAULT NULL,
    receipt_footer TEXT DEFAULT NULL,
    last_payment_date DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Add foreign key to users table for shop_id
ALTER TABLE users ADD FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE SET NULL;

-- Products Table
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    shop_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    barcode VARCHAR(100) DEFAULT NULL,
    image_url VARCHAR(255) DEFAULT NULL,
    description TEXT,
    purchase_price DECIMAL(10, 2) DEFAULT 0.00,
    supplier VARCHAR(150) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    INDEX idx_shop_category (shop_id, category),
    INDEX idx_barcode (barcode)
);

-- Inventory Table
CREATE TABLE inventory (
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

-- Sales Table
CREATE TABLE sales (
    id INT PRIMARY KEY AUTO_INCREMENT,
    shop_id INT NOT NULL,
    staff_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    original_total DECIMAL(10, 2) DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    refunded_amount DECIMAL(10, 2) DEFAULT 0.00,
    status ENUM('completed', 'returned', 'partially_returned') DEFAULT 'completed',
    payment_method ENUM('cash', 'card', 'mobile_money') DEFAULT 'cash',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
    FOREIGN KEY (staff_id) REFERENCES users(id),
    INDEX idx_shop_date (shop_id, created_at),
    INDEX idx_date (created_at)
);

-- Sale Items Table
CREATE TABLE sale_items (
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

-- Transactions Table (Payment History)
CREATE TABLE transactions (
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

-- Broadcasts Table
CREATE TABLE broadcasts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    message TEXT NOT NULL,
    type ENUM('info', 'warning', 'maintenance') DEFAULT 'info',
    target_role VARCHAR(50) DEFAULT 'All',
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_date (sent_at)
);

-- Settings Table
CREATE TABLE settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT INTO settings (setting_key, setting_value) VALUES 
('payment_required', 'false'),
('trial_days', '30'),
('monthly_price', '29.99');

-- Activity Logs Table
CREATE TABLE activity_logs (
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

-- Create default admin user (password: admin123)
INSERT INTO users (name, email, password, role_id, status) VALUES 
('System Admin', 'admin@sera.com', '$2a$10$YourHashedPasswordHere', 1, 'active');
