ALTER TABLE shops ADD COLUMN subscription_status VARCHAR(20) DEFAULT 'trial';
ALTER TABLE shops ADD COLUMN subscription_expiry DATE;
ALTER TABLE shops ADD COLUMN last_payment_date DATETIME;
