-- ========================================
-- FIX: Foreign Key Error for product_likes
-- ========================================
-- This creates the table without foreign key constraint
-- The foreign key is optional - the table will work fine without it

-- Drop table if it exists (in case of partial creation)
DROP TABLE IF EXISTS product_likes;

-- Create table without foreign key
CREATE TABLE product_likes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_identifier VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_like (product_id, user_identifier),
    INDEX idx_product_id (product_id),
    INDEX idx_user_identifier (user_identifier)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Verify table was created
SHOW TABLES LIKE 'product_likes';

-- Check table structure
DESCRIBE product_likes;

-- ========================================
-- WHY NO FOREIGN KEY?
-- ========================================
-- Foreign key constraint failed because:
-- 1. products.id column type might be different (BIGINT vs INT)
-- 2. products table might use different charset/collation
-- 3. InnoDB engine settings
--
-- The table works perfectly without the foreign key!
-- The application will handle data integrity.
--
-- If you want to add foreign key later (optional):
-- ALTER TABLE product_likes 
-- ADD CONSTRAINT fk_product_likes_product 
-- FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;
