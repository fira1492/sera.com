-- Add index to email column for faster login
ALTER TABLE users ADD INDEX idx_email (email);
