-- Add advanced fields for Smart POS
ALTER TABLE products ADD COLUMN purchase_price DECIMAL(10, 2) DEFAULT 0.00;
ALTER TABLE products ADD COLUMN supplier VARCHAR(150) DEFAULT NULL;
ALTER TABLE sales ADD COLUMN discount_amount DECIMAL(10, 2) DEFAULT 0.00;
ALTER TABLE sales ADD COLUMN original_total DECIMAL(10, 2) DEFAULT 0.00;
