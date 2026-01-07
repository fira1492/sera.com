-- Migration to fix returns and profit calculation
USE sera_inventory;

-- 1. Add status and refunded_amount to sales if missing
ALTER TABLE sales ADD COLUMN IF NOT EXISTS status ENUM('completed', 'returned', 'partially_returned') DEFAULT 'completed';
ALTER TABLE sales ADD COLUMN IF NOT EXISTS refunded_amount DECIMAL(10, 2) DEFAULT 0.00;

-- 2. Add purchase_price to sale_items if missing
ALTER TABLE sale_items ADD COLUMN IF NOT EXISTS purchase_price DECIMAL(10, 2) DEFAULT 0.00;

-- 3. Populate purchase_price in sale_items from products for existing records
UPDATE sale_items si
JOIN products p ON si.product_id = p.id
SET si.purchase_price = p.purchase_price
WHERE si.purchase_price = 0 OR si.purchase_price IS NULL;

-- 4. Update sales status for existing returns
UPDATE sales s
JOIN (
    SELECT sale_id, SUM(refund_amount) as total_refunded
    FROM returns
    WHERE sale_id IS NOT NULL
    GROUP BY sale_id
) r ON s.id = r.sale_id
SET s.refunded_amount = r.total_refunded,
    s.status = CASE 
        WHEN r.total_refunded >= s.total_amount THEN 'returned'
        ELSE 'partially_returned'
    END;
