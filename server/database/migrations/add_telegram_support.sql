-- Select the database
USE sera_inventory;

-- Add telegram_chat_id column to users table
ALTER TABLE users 
ADD COLUMN telegram_chat_id VARCHAR(255) DEFAULT NULL,
ADD COLUMN telegram_notifications_enabled BOOLEAN DEFAULT FALSE;

-- Add index for faster lookups
CREATE INDEX idx_telegram_chat_id ON users(telegram_chat_id);

-- Add telegram_settings table for bot configuration
CREATE TABLE IF NOT EXISTS telegram_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT INTO telegram_settings (setting_key, setting_value) VALUES
('low_stock_notifications', 'true'),
('order_notifications', 'true'),
('daily_reports', 'true'),
('daily_report_time', '18:00');
