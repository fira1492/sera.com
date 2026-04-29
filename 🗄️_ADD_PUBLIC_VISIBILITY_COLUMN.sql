-- Add is_public column to products table
-- This allows shop owners to hide specific products from public search

ALTER TABLE products 
ADD COLUMN is_public TINYINT(1) DEFAULT 1 COMMENT 'Whether product is visible in public search (1=visible, 0=hidden)';

-- Update existing products to be public by default
UPDATE products SET is_public = 1 WHERE is_public IS NULL;

-- Add index for better query performance
CREATE INDEX idx_products_is_public ON products(is_public);
