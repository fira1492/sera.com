-- ========================================
-- FIX: Add ALL missing columns
-- ========================================
-- This adds columns to BOTH shops and users tables
-- Safe to run multiple times (uses IF NOT EXISTS)

-- ========================================
-- PART 1: Shop Location Columns
-- ========================================
ALTER TABLE shops 
ADD COLUMN IF NOT EXISTS address TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS city VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS phone VARCHAR(20) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS opening_hours TEXT DEFAULT NULL;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_city ON shops(city);
CREATE INDEX IF NOT EXISTS idx_location ON shops(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_public ON shops(is_public);

-- ========================================
-- PART 2: User Telegram Columns
-- ========================================
ALTER TABLE users
ADD COLUMN IF NOT EXISTS telegram_chat_id VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS telegram_notifications TINYINT(1) DEFAULT 1;

-- Add index for telegram lookups
CREATE INDEX IF NOT EXISTS idx_telegram_chat_id ON users(telegram_chat_id);

-- ========================================
-- PART 3: Product Search Index (Optional)
-- ========================================
-- This might fail if it already exists - that's OK
ALTER TABLE products ADD FULLTEXT INDEX IF NOT EXISTS idx_product_search (name, description);

-- ========================================
-- VERIFICATION
-- ========================================
-- Run this to verify all columns were added:
SELECT 'shops' as table_name, COLUMN_NAME 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'shops' 
AND COLUMN_NAME IN ('address', 'city', 'phone', 'latitude', 'longitude', 'is_public', 'opening_hours')
UNION ALL
SELECT 'users' as table_name, COLUMN_NAME 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'users' 
AND COLUMN_NAME IN ('telegram_chat_id', 'telegram_notifications')
ORDER BY table_name, COLUMN_NAME;

-- You should see 9 rows total:
-- shops: address, city, is_public, latitude, longitude, opening_hours, phone (7 rows)
-- users: telegram_chat_id, telegram_notifications (2 rows)
