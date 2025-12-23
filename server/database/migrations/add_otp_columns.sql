USE sera_inventory;

ALTER TABLE users 
ADD COLUMN otp_code VARCHAR(6) NULL,
ADD COLUMN otp_expiry DATETIME NULL;
