-- Add business_type column to shops table
ALTER TABLE shops ADD COLUMN business_type ENUM('shop', 'cafe', 'hotel', 'resort', 'wholesaler') DEFAULT 'shop';

-- Add Waiter role to roles table
INSERT IGNORE INTO roles (name, description) VALUES ('Waiter', 'Staff member for taking orders');
