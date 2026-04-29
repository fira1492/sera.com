-- ========================================
-- DIAGNOSTIC: Check if columns exist
-- ========================================
-- Run this in phpMyAdmin to see what columns you have

-- Check shops table columns
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'shops' 
AND COLUMN_NAME IN ('address', 'city', 'phone', 'latitude', 'longitude', 'is_public', 'opening_hours')
ORDER BY COLUMN_NAME;

-- Check users table columns (for telegram)
SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'users' 
AND COLUMN_NAME IN ('telegram_chat_id', 'telegram_notifications')
ORDER BY COLUMN_NAME;

-- ========================================
-- EXPECTED RESULTS:
-- ========================================
-- For shops table, you should see 7 rows:
-- - address (TEXT)
-- - city (VARCHAR(100))
-- - is_public (TINYINT/BOOLEAN)
-- - latitude (DECIMAL(10,8))
-- - longitude (DECIMAL(11,8))
-- - opening_hours (TEXT)
-- - phone (VARCHAR(20))
--
-- For users table, you should see 2 rows:
-- - telegram_chat_id (VARCHAR(100))
-- - telegram_notifications (TINYINT)
--
-- If you see FEWER rows, those columns are MISSING!
-- Run the migration SQL to add them.
