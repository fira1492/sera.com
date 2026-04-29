-- ========================================
-- CHECK PRODUCTS TABLE STRUCTURE
-- ========================================
-- Run this first to see what columns exist

-- Show all columns in products table
DESCRIBE products;

-- Or use this alternative:
SHOW COLUMNS FROM products;

-- Check if image_url column exists
SELECT COUNT(*) as image_url_exists
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'products' 
AND COLUMN_NAME = 'image_url';

-- Check if like_count column exists
SELECT COUNT(*) as like_count_exists
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'products' 
AND COLUMN_NAME = 'like_count';

-- ========================================
-- EXPECTED RESULT:
-- ========================================
-- If columns are missing, both counts will be 0
-- Then run: 🔧_ADD_MISSING_PRODUCT_COLUMNS.sql
