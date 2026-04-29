-- ========================================
-- RUN THIS SQL IN CPANEL PHPMYADMIN
-- ========================================
-- This adds the missing columns to your shops table
-- for the public search feature to work

-- Step 1: Add new columns to shops table
ALTER TABLE shops 
ADD COLUMN IF NOT EXISTS address TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS city VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS phone VARCHAR(20) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS opening_hours TEXT DEFAULT NULL;

-- Step 2: Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_city ON shops(city);
CREATE INDEX IF NOT EXISTS idx_location ON shops(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_public ON shops(is_public);

-- Step 3: Add full-text search for products (optional but recommended)
-- Note: This might fail if index already exists, that's OK
ALTER TABLE products ADD FULLTEXT INDEX idx_product_search (name, description);

-- ========================================
-- DONE! Your database is now ready
-- ========================================
