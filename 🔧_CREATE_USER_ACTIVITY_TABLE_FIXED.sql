-- User Activity Tracking Table (Fixed - No Foreign Key)
-- Run this in phpMyAdmin

-- Create table without foreign key constraint
CREATE TABLE IF NOT EXISTS user_activity (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    user_email VARCHAR(255),
    user_name VARCHAR(255),
    user_role VARCHAR(50),
    action_type VARCHAR(100),
    page_url VARCHAR(500),
    page_title VARCHAR(200),
    ip_address VARCHAR(45),
    user_agent TEXT,
    device_type VARCHAR(20),
    browser VARCHAR(50),
    os VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_created (created_at),
    INDEX idx_action (action_type),
    INDEX idx_email (user_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Verify table created
SELECT 'User activity table created successfully!' as status;

-- Check table structure
DESCRIBE user_activity;
