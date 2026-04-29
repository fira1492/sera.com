-- Create visitors tracking table
CREATE TABLE IF NOT EXISTS `visitors` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `ip_address` VARCHAR(45) NOT NULL,
  `user_agent` TEXT,
  `device_type` VARCHAR(50),
  `browser` VARCHAR(50),
  `os` VARCHAR(50),
  `country` VARCHAR(100),
  `city` VARCHAR(100),
  `page_url` VARCHAR(500),
  `referrer` VARCHAR(500),
  `session_id` VARCHAR(100),
  `is_bot` BOOLEAN DEFAULT FALSE,
  `visit_duration` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_ip` (`ip_address`),
  INDEX `idx_session` (`session_id`),
  INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Create page views table
CREATE TABLE IF NOT EXISTS `page_views` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `visitor_id` INT,
  `page_url` VARCHAR(500),
  `page_title` VARCHAR(200),
  `time_spent` INT DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`visitor_id`) REFERENCES `visitors`(`id`) ON DELETE CASCADE,
  INDEX `idx_visitor` (`visitor_id`),
  INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Run this SQL in phpMyAdmin to create the tables
