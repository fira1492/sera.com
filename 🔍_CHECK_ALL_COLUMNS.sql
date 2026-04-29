-- ========================================
-- CHECK ALL REQUIRED COLUMNS
-- ========================================
-- Run this to see what columns are missing

-- 1. Check products table
SELECT 'PRODUCTS TABLE' as info;
DESCRIBE products;

-- 2. Check shops table  
SELECT 'SHOPS TABLE' as info;
DESCRIBE shops;

-- 3. Check specific columns in products
SELECT 
    'Products Columns Check' as info,
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'products'
ORDER BY ORDINAL_POSITION;

-- 4. Check specific columns in shops
SELECT 
    'Shops Columns Check' as info,
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'shops'
ORDER BY ORDINAL_POSITION;

-- 5. Check if required columns exist
SELECT 
    'Missing Columns Check' as info,
    'products' as table_name,
    'image_url' as column_name,
    CASE WHEN EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'products' AND COLUMN_NAME = 'image_url'
    ) THEN 'EXISTS ✓' ELSE 'MISSING ✗' END as status
UNION ALL
SELECT 
    'Missing Columns Check',
    'products',
    'like_count',
    CASE WHEN EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'products' AND COLUMN_NAME = 'like_count'
    ) THEN 'EXISTS ✓' ELSE 'MISSING ✗' END
UNION ALL
SELECT 
    'Missing Columns Check',
    'shops',
    'is_public',
    CASE WHEN EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'shops' AND COLUMN_NAME = 'is_public'
    ) THEN 'EXISTS ✓' ELSE 'MISSING ✗' END
UNION ALL
SELECT 
    'Missing Columns Check',
    'shops',
    'city',
    CASE WHEN EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'shops' AND COLUMN_NAME = 'city'
    ) THEN 'EXISTS ✓' ELSE 'MISSING ✗' END;

-- 6. Check if there's any data
SELECT 'Data Check' as info, COUNT(*) as product_count FROM products;
SELECT 'Data Check' as info, COUNT(*) as shop_count FROM shops;
SELECT 'Data Check' as info, COUNT(*) as public_shop_count FROM shops WHERE is_public = 1;

-- ========================================
-- WHAT TO LOOK FOR:
-- ========================================
-- If you see "MISSING ✗" for any column, run: 🚀_DEPLOY_ALL_CHANGES.sql
-- If product_count or shop_count is 0, you need to add data first
-- If public_shop_count is 0, shops need to be made public
