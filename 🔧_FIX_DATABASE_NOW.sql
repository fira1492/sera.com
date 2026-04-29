-- ========================================
-- FIX DATABASE - Add Missing Columns
-- ========================================
-- Run this in phpMyAdmin to fix both issues

-- Step 1: Check current columns
SELECT 'Checking products table...' as status;
SHOW COLUMNS FROM products LIKE 'like_count';

SELECT 'Checking shops table...' as status;
SHOW COLUMNS FROM shops LIKE 'logo_url';

-- Step 2: Add like_count to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0 
COMMENT 'Number of likes for this product';

-- Step 3: Add logo_url to shops table (if missing)
ALTER TABLE shops 
ADD COLUMN IF NOT EXISTS logo_url VARCHAR(500) DEFAULT NULL 
COMMENT 'URL to shop logo image';

-- Step 4: Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_like_count ON products(like_count);
CREATE INDEX IF NOT EXISTS idx_logo_url ON shops(logo_url);

-- Step 5: Verify columns were added
SELECT 'Verification - Products table:' as status;
SHOW COLUMNS FROM products WHERE Field IN ('like_count', 'image_url');

SELECT 'Verification - Shops table:' as status;
SHOW COLUMNS FROM shops WHERE Field IN ('logo_url', 'name');

-- Step 6: Check sample data
SELECT 'Sample products with like_count:' as status;
SELECT id, name, like_count, image_url FROM products LIMIT 5;

SELECT 'Sample shops with logo_url:' as status;
SELECT id, name, logo_url FROM shops LIMIT 5;

-- ========================================
-- SUCCESS!
-- ========================================
-- If you see the columns above, the fix worked!
-- 
-- Next steps:
-- 1. Restart your backend in cPanel
-- 2. Clear browser cache (Ctrl+Shift+Delete)
-- 3. Refresh the POS and Search pages
-- 4. Like count should now show in POS
-- 5. Shop logos should now show in Search
