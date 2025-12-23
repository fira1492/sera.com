-- Add Agent role and agent-specific fields
INSERT INTO roles (name, description) VALUES ('Agent', 'Partner who refers new shop owners for commission');

-- Add agent-specific fields to users table
ALTER TABLE users 
ADD COLUMN phone VARCHAR(20) DEFAULT NULL,
ADD COLUMN bank_account VARCHAR(100) DEFAULT NULL,
ADD COLUMN referral_code VARCHAR(20) UNIQUE DEFAULT NULL,
ADD COLUMN referred_by INT DEFAULT NULL,
ADD FOREIGN KEY (referred_by) REFERENCES users(id) ON DELETE SET NULL;

-- Update shops table for payments
ALTER TABLE shops ADD COLUMN last_payment_date TIMESTAMP NULL DEFAULT NULL;

-- Create transactions table
CREATE TABLE transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    shop_id INT NOT NULL,
    tx_ref VARCHAR(100) NOT NULL UNIQUE,
    amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'success', 'failed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (shop_id) REFERENCES shops(id)
);

-- Create Commissions table
CREATE TABLE commissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    agent_id INT NOT NULL,
    referred_shop_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
    payment_date TIMESTAMP NULL DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (referred_shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

-- Add setting for Agent System
INSERT INTO settings (setting_key, setting_value) VALUES ('agent_system_enabled', 'true');
