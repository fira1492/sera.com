-- ========================================
-- ADD PRODUCT LIKES FEATURE
-- ========================================
-- This creates a table to track product likes/favorites

-- Create product_likes table
CREATE TABLE IF NOT EXISTS product_likes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_identifier VARCHAR(255) NOT NULL COMMENT 'Can be user_id or session_id for anonymous users',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_like (product_id, user_identifier),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product_id (product_id),
    INDEX idx_user_identifier (user_identifier)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add like_count column to products table for caching
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0 COMMENT 'Cached count of likes';

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_like_count ON products(like_count);

-- ========================================
-- VERIFICATION
-- ========================================
-- Check if table was created
SHOW TABLES LIKE 'product_likes';

-- Check columns
DESCRIBE product_likes;
DESCRIBE products;

-- ========================================
-- SAMPLE QUERIES
-- ========================================

-- Get products with most likes
SELECT p.id, p.name, p.like_count, s.name as shop_name
FROM products p
JOIN shops s ON p.shop_id = s.id
ORDER BY p.like_count DESC
LIMIT 10;

-- Get total likes for a product
SELECT COUNT(*) as total_likes
FROM product_likes
WHERE product_id = 1;

-- Check if user liked a product
SELECT EXISTS(
    SELECT 1 FROM product_likes 
    WHERE product_id = 1 AND user_identifier = 'user_123'
) as is_liked;

-- ========================================
-- NOTES
-- ========================================
-- user_identifier can be:
-- - user_id (for logged in users)
-- - session_id or IP address (for anonymous users)
-- - This allows both logged-in and guest users to like products
