-- ========================================
-- CLEAN INVALID IMAGE URLS
-- ========================================
-- This removes the invalid URLs causing 404 errors

-- 1. Check what invalid URLs exist
SELECT 'BEFORE CLEANUP - Products' as info, id, name, image_url
FROM products 
WHERE image_url IS NOT NULL 
AND (
    image_url LIKE '%/11' 
    OR image_url LIKE '%logs.png'
    OR image_url NOT LIKE 'https://sera-inventory.com/api/uploads/%'
);

SELECT 'BEFORE CLEANUP - Shops' as info, id, name, logo_url
FROM shops 
WHERE logo_url IS NOT NULL 
AND (
    logo_url LIKE '%/11' 
    OR logo_url LIKE '%logs.png'
    OR logo_url NOT LIKE 'https://sera-inventory.com/api/uploads/%'
);

-- 2. Remove invalid URLs from products
UPDATE products 
SET image_url = NULL 
WHERE image_url IS NOT NULL 
AND (
    image_url LIKE '%/11' 
    OR image_url LIKE '%logs.png'
    OR image_url NOT LIKE 'https://sera-inventory.com/api/uploads/%'
);

-- 3. Remove invalid URLs from shops
UPDATE shops 
SET logo_url = NULL 
WHERE logo_url IS NOT NULL 
AND (
    logo_url LIKE '%/11' 
    OR logo_url LIKE '%logs.png'
    OR logo_url NOT LIKE 'https://sera-inventory.com/api/uploads/%'
);

-- 4. Verify cleanup
SELECT 'AFTER CLEANUP - Products' as info, COUNT(*) as count
FROM products 
WHERE image_url IS NOT NULL;

SELECT 'AFTER CLEANUP - Shops' as info, COUNT(*) as count
FROM shops 
WHERE logo_url IS NOT NULL;

-- 5. Show remaining valid URLs (should all be correct now)
SELECT 'Valid Product Images' as info, id, name, image_url
FROM products 
WHERE image_url IS NOT NULL 
LIMIT 5;

SELECT 'Valid Shop Logos' as info, id, name, logo_url
FROM shops 
WHERE logo_url IS NOT NULL 
LIMIT 5;

-- ========================================
-- DONE!
-- ========================================
-- Invalid URLs have been removed.
-- Products/shops without images will show placeholder.
-- Users can re-upload images via Dashboard.
