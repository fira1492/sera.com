-- Force update of status enum to include partially_returned
USE sera_inventory;

ALTER TABLE sales MODIFY COLUMN status ENUM('completed', 'returned', 'partially_returned') DEFAULT 'completed';

-- Verify and Fix existing data
-- If any sales have refunded_amount > 0 but < total_amount, ensure they are partially_returned
UPDATE sales 
SET status = 'partially_returned' 
WHERE refunded_amount > 0 
AND refunded_amount < total_amount 
AND status = 'returned'; -- Fixes cases where it was incorrectly set to returned due to enum limits

-- Ensure fully returned ones are 'returned'
UPDATE sales 
SET status = 'returned' 
WHERE refunded_amount >= total_amount;
