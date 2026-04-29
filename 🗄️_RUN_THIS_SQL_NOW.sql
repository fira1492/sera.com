-- ========================================
-- PRODUCT LIKES FEATURE - DATABASE MIGRATION
-- ========================================
-- Run this in phpMyAdmin to enable product likes
-- Database: sera_inventory (or your database name)

-- Step 1: Create product_likes table
CREATE TABLE IF NOT EXISTS product_likes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_identifier VARCHAR(255) NOT NULL COMMENT 'Anonymous user ID or user_id for logged in users',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Prevent duplicate likes from same user
    UNIQUE KEY unique_like (product_id, user_identifier),
    
    -- Foreign key to products table
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    
    -- Indexes for performance
    INDEX idx_product_id (product_id),
    INDEX idx_user_identifier (user_identifier)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Step 2: Add like_count column to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0 COMMENT 'Cached count of total likes';

-- Step 3: Create index on like_count for sorting
CREATE INDEX IF NOT EXISTS idx_like_count ON products(like_count);

-- ========================================
-- VERIFICATION QUERIES
-- ========================================

-- Check if product_likes table was created
SHOW TABLES LIKE 'product_likes';

-- Check product_likes table structure
DESCRIBE product_likes;

-- Check if like_count column was added to products
SHOW COLUMNS FROM products LIKE 'like_count';

-- ========================================
-- SUCCESS!
-- ========================================
-- If you see the tables and columns above, the migration was successful!
-- 
-- Next steps:
-- 1. Build frontend: npm run build (in client folder)
-- 2. Upload client/out/ to cPanel public_html/
-- 3. Test the like feature on your search page
-- 
-- The backend API endpoints are already deployed and ready!
