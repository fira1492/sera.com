-- ========================================
-- COMPLETE SQL MIGRATION
-- Run this in phpMyAdmin to apply all changes
-- ========================================

-- 1. Add shop location columns (if not exists)
ALTER TABLE shops 
ADD COLUMN IF NOT EXISTS address TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS city VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS phone VARCHAR(20) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS opening_hours TEXT DEFAULT NULL;

-- 2. Add indexes for shop location
CREATE INDEX IF NOT EXISTS idx_city ON shops(city);
CREATE INDEX IF NOT EXISTS idx_location ON shops(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_public ON shops(is_public);

-- 3. Add telegram columns to users (if not exists)
ALTER TABLE users
ADD COLUMN IF NOT EXISTS telegram_chat_id VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS telegram_notifications TINYINT(1) DEFAULT 1;

CREATE INDEX IF NOT EXISTS idx_telegram_chat_id ON users(telegram_chat_id);

-- 4. Add image_url and like_count columns to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS image_url VARCHAR(500) DEFAULT NULL COMMENT 'URL to product image',
ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0 COMMENT 'Cached count of product likes';

CREATE INDEX IF NOT EXISTS idx_image_url ON products(image_url);
CREATE INDEX IF NOT EXISTS idx_like_count ON products(like_count);

-- 5. Add product search index
ALTER TABLE products ADD FULLTEXT INDEX IF NOT EXISTS idx_product_search (name, description);

-- 7. Create product likes table (without foreign key to avoid constraint errors)
CREATE TABLE IF NOT EXISTS product_likes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_identifier VARCHAR(255) NOT NULL COMMENT 'Can be user_id or session_id for anonymous users',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_like (product_id, user_identifier),
    INDEX idx_product_id (product_id),
    INDEX idx_user_identifier (user_identifier)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================
-- VERIFICATION QUERIES
-- ========================================

-- Check shops table columns
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'shops' 
AND COLUMN_NAME IN ('address', 'city', 'phone', 'latitude', 'longitude', 'is_public', 'opening_hours')
ORDER BY COLUMN_NAME;

-- Check users table columns
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'users' 
AND COLUMN_NAME IN ('telegram_chat_id', 'telegram_notifications')
ORDER BY COLUMN_NAME;

-- Check products table columns
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'products' 
AND COLUMN_NAME IN ('image_url', 'like_count')
ORDER BY COLUMN_NAME;

-- Check if product_likes table exists
SHOW TABLES LIKE 'product_likes';

-- ========================================
-- EXPECTED RESULTS
-- ========================================
-- You should see:
-- - 7 columns in shops table (address, city, is_public, latitude, longitude, opening_hours, phone)
-- - 2 columns in users table (telegram_chat_id, telegram_notifications)
-- - 2 columns in products table (image_url, like_count)
-- - 1 table named 'product_likes'
--
-- If all appear, migration is successful! ✅
