-- Security Events Table for Real-Time Attack Detection
-- Run this in phpMyAdmin

CREATE TABLE IF NOT EXISTS security_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ip_address VARCHAR(45) NOT NULL,
    user_id INT NULL,
    event_type VARCHAR(50) NOT NULL,
    endpoint VARCHAR(500),
    method VARCHAR(10),
    user_agent TEXT,
    request_body_size INT,
    status_code INT,
    details TEXT,
    risk_score INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ip (ip_address),
    INDEX idx_event_type (event_type),
    INDEX idx_created (created_at),
    INDEX idx_risk (risk_score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Verify table created
SELECT 'Security events table created successfully!' as status;

-- Check table structure
DESCRIBE security_events;
