-- ========================================
-- CREATE ADMIN USER FOR CPANEL
-- Run this in phpMyAdmin after importing schema_cpanel.sql
-- ========================================

-- Create admin user with password: admin123
-- You can change the password after first login via the application

INSERT INTO users (name, email, password, role_id, status) 
VALUES (
    'System Admin', 
    'admin@sera.com', 
    '$2a$10$vQHnj3/r8eYVGZ7K5m5jyOXNxP3DVEh3ZkxF4KJ9C8YbXKmV85rKm', 
    1, 
    'active'
);

-- ========================================
-- DEFAULT LOGIN CREDENTIALS
-- ========================================
-- Email: admin@sera.com
-- Password: admin123
-- 
-- ⚠️ IMPORTANT: Change this password immediately after first login!
-- ========================================

-- Verify admin user was created:
SELECT id, name, email, role_id, status FROM users WHERE email = 'admin@sera.com';

-- ========================================
-- TO CREATE A CUSTOM PASSWORD:
-- ========================================
-- 1. Use an online bcrypt generator:
--    https://bcrypt-generator.com/
--    or
--    https://www.browserling.com/tools/bcrypt
-- 
-- 2. Enter your desired password
-- 3. Set rounds to 10
-- 4. Copy the generated hash
-- 
-- 5. Run this SQL (replace HASH with your generated hash):
--    UPDATE users SET password = 'YOUR_HASH_HERE' WHERE email = 'admin@sera.com';
-- ========================================
