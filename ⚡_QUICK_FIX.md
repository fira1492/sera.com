# ⚡ QUICK FIX: Shop Settings Not Saving

## Problem
Shop settings (address, city, phone, location, opening hours) don't save to database.

## Cause
Database columns don't exist yet.

## Fix (2 minutes)

### 1. Open phpMyAdmin
- cPanel → phpMyAdmin
- Select your database

### 2. Run This SQL
Click SQL tab, paste this, click Go:

```sql
ALTER TABLE shops 
ADD COLUMN IF NOT EXISTS address TEXT DEFAULT NULL,
ADD COLUMN IF NOT EXISTS city VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS phone VARCHAR(20) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS opening_hours TEXT DEFAULT NULL;

ALTER TABLE users
ADD COLUMN IF NOT EXISTS telegram_chat_id VARCHAR(100) DEFAULT NULL,
ADD COLUMN IF NOT EXISTS telegram_notifications TINYINT(1) DEFAULT 1;

CREATE INDEX IF NOT EXISTS idx_city ON shops(city);
CREATE INDEX IF NOT EXISTS idx_location ON shops(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_public ON shops(is_public);
```

### 3. Restart Backend
- cPanel → Setup Node.js App → Restart

### 4. Test
- Clear browser cache
- Go to Shop Settings
- Fill form and save
- Refresh page
- Data should persist!

## Done! ✅

For detailed explanation, see: `🚨_WHY_DATA_NOT_SAVING.md`
