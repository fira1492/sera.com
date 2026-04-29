-- ========================================
-- ADD MISSING COLUMNS TO PRODUCTS TABLE
-- ========================================
-- This adds image_url and like_count columns

-- 1. Add image_url column (for product images)
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS image_url VARCHAR(500) DEFAULT NULL 
COMMENT 'URL to product image';

-- 2. Add like_count column (for tracking likes)
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0 
COMMENT 'Cached count of product likes';

-- 3. Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_image_url ON products(image_url);
CREATE INDEX IF NOT EXISTS idx_like_count ON products(like_count);

-- ========================================
-- VERIFICATION
-- ========================================

-- Check if columns were added
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE,
    COLUMN_DEFAULT,
    COLUMN_COMMENT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'products' 
AND COLUMN_NAME IN ('image_url', 'like_count')
ORDER BY COLUMN_NAME;

-- Show all products table columns
DESCRIBE products;

-- ========================================
-- EXPECTED RESULT:
-- ========================================
-- You should see:
-- - image_url: VARCHAR(500), NULL, NULL
-- - like_count: INT, NO, 0
--
-- If you see both columns, SUCCESS! ✅
-- ========================================
