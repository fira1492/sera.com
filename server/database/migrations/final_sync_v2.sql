-- Final Synchronization Migration for Sera v2.0
-- Ensures all features (Multiple Shops, Logos, Receipts, Returns) are supported

USE sera_inventory;

-- 1. Ensure Shops table has Logo and Receipt support
ALTER TABLE shops ADD COLUMN IF NOT EXISTS logo_url TEXT NULL AFTER subscription_expiry;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS receipt_header TEXT NULL AFTER logo_url;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS receipt_footer TEXT NULL AFTER receipt_header;

-- 2. Ensure Broadcasts table supports Role-based targeting
ALTER TABLE broadcasts ADD COLUMN IF NOT EXISTS target_role VARCHAR(50) DEFAULT 'All' AFTER type;

-- 3. Ensure Sales table has Return and Financial tracking (if not already added)
ALTER TABLE sales ADD COLUMN IF NOT EXISTS status ENUM('completed', 'returned', 'partially_returned') DEFAULT 'completed';
ALTER TABLE sales ADD COLUMN IF NOT EXISTS refunded_amount DECIMAL(10, 2) DEFAULT 0.00;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS original_total DECIMAL(10, 2) DEFAULT 0.00;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(10, 2) DEFAULT 0.00;

-- 4. Ensure Products and Sale Items have purchase price tracking for accurate profit
ALTER TABLE products ADD COLUMN IF NOT EXISTS purchase_price DECIMAL(10, 2) DEFAULT 0.00;
ALTER TABLE sale_items ADD COLUMN IF NOT EXISTS purchase_price DECIMAL(10, 2) DEFAULT 0.00;

-- 5. Add Telegram support columns to users
ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_chat_id VARCHAR(255) DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_notifications_enabled BOOLEAN DEFAULT FALSE;

-- Sync existing purchase prices to sale items for past profit reporting
UPDATE sale_items si
JOIN products p ON si.product_id = p.id
SET si.purchase_price = p.purchase_price
WHERE si.purchase_price = 0 OR si.purchase_price IS NULL;
