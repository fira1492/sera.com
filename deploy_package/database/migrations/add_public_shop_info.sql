-- Add location and contact information to shops table for public search
ALTER TABLE shops 
ADD COLUMN address TEXT DEFAULT NULL,
ADD COLUMN city VARCHAR(100) DEFAULT NULL,
ADD COLUMN latitude DECIMAL(10, 8) DEFAULT NULL,
ADD COLUMN longitude DECIMAL(11, 8) DEFAULT NULL,
ADD COLUMN phone VARCHAR(20) DEFAULT NULL,
ADD COLUMN is_public BOOLEAN DEFAULT TRUE,
ADD COLUMN opening_hours TEXT DEFAULT NULL;

-- Add indexes for location-based search
CREATE INDEX idx_city ON shops(city);
CREATE INDEX idx_location ON shops(latitude, longitude);
CREATE INDEX idx_public ON shops(is_public);

-- Add full-text search index for product names
ALTER TABLE products ADD FULLTEXT INDEX idx_product_search (name, description);
