# 🗄️ Run Database Migration - Add Missing Columns

## The Problem

Your production database is missing required columns:
```
❌ Unknown column 'city' in 'SELECT'
❌ Unknown column 's.is_public' in 'WHERE'
```

## The Solution

Run the database migration to add these columns to the `shops` table.

## Option 1: Via SSH (Recommended)

```bash
# Connect to server
ssh serainve@sera-inventory.com

# Navigate to backend
cd ~/backend

# Run migration script
node run_public_shop_migration.js
```

## Option 2: Via cPanel Terminal

1. **Go to cPanel → Terminal**
2. **Run:**
```bash
cd ~/backend
node run_public_shop_migration.js
```

## Option 3: Via phpMyAdmin (Manual SQL)

1. **Login to cPanel**
2. **Go to phpMyAdmin**
3. **Select your database** (probably `serainve_sera` or similar)
4. **Click "SQL" tab**
5. **Paste this SQL:**

```sql
-- Add missing columns to shops table
ALTER TABLE shops 
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS address VARCHAR(255),
ADD COLUMN IF NOT EXISTS city VARCHAR(100),
ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8),
ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8),
ADD COLUMN IF NOT EXISTS opening_hours TEXT;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_shops_public ON shops(is_public, subscription_status);
CREATE INDEX IF NOT EXISTS idx_shops_city ON shops(city);
CREATE INDEX IF NOT EXISTS idx_shops_location ON shops(latitude, longitude);

-- Verify columns were added
DESCRIBE shops;
```

6. **Click "Go"**
7. **Check results** - should show "Query OK"

## Option 4: Upload Migration Script

If `run_public_shop_migration.js` doesn't exist on server:

1. **Upload the file:**
   - From: `run_public_shop_migration.js` (local)
   - To: `/home/serainve/backend/run_public_shop_migration.js` (server)

2. **Run via SSH or Terminal:**
```bash
cd ~/backend
node run_public_shop_migration.js
```

## Verify Migration Worked

### Test 1: Check Database Columns

In phpMyAdmin, run:
```sql
DESCRIBE shops;
```

Should show these columns:
- ✅ `is_public` (tinyint)
- ✅ `address` (varchar)
- ✅ `city` (varchar)
- ✅ `phone` (varchar)
- ✅ `latitude` (decimal)
- ✅ `longitude` (decimal)
- ✅ `opening_hours` (text)

### Test 2: Test API Endpoints

Open browser and test:
```
https://sera-inventory.com/api/public/categories
https://sera-inventory.com/api/public/cities
https://sera-inventory.com/api/public/shops
```

Should return JSON (not errors)!

## If Migration Script Doesn't Exist

Create it manually on server:

1. **Via cPanel File Manager:**
   - Navigate to `/home/serainve/backend/`
   - Create new file: `run_public_shop_migration.js`
   - Paste this content:

```javascript
const { pool } = require('./config/db');

async function runMigration() {
    try {
        console.log('🔄 Running public shop migration...');

        // Add columns to shops table
        await pool.query(`
            ALTER TABLE shops 
            ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS address VARCHAR(255),
            ADD COLUMN IF NOT EXISTS city VARCHAR(100),
            ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
            ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8),
            ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8),
            ADD COLUMN IF NOT EXISTS opening_hours TEXT
        `);

        console.log('✅ Columns added successfully');

        // Create indexes
        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_shops_public 
            ON shops(is_public, subscription_status)
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_shops_city 
            ON shops(city)
        `);

        await pool.query(`
            CREATE INDEX IF NOT EXISTS idx_shops_location 
            ON shops(latitude, longitude)
        `);

        console.log('✅ Indexes created successfully');
        console.log('✅ Migration completed!');

        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
}

runMigration();
```

2. **Save and run:**
```bash
cd ~/backend
node run_public_shop_migration.js
```

## After Migration

### 1. Restart Node.js App (Optional)

The app should automatically pick up the changes, but you can restart:
- cPanel → Setup Node.js App → Restart

### 2. Enable Public Access for Your Shop

1. **Login to your application**
2. **Go to:** Settings → Shop Settings
3. **Enable:** "Make shop public" checkbox
4. **Fill in:**
   - Address
   - City
   - Phone number
   - Opening hours (optional)
5. **Click:** Save

### 3. Test Search Page

1. **Clear browser cache** (Ctrl+Shift+Delete)
2. **Go to:** `https://sera-inventory.com/search`
3. **Try:**
   - Searching for products
   - Clicking "Browse All Shops"
   - Filtering by category/city

Should work now!

## Common Issues

### Issue: "Table doesn't exist"

**Fix:** Check database name in `.env` file matches actual database

### Issue: "Access denied"

**Fix:** Check database user has ALTER permissions

### Issue: "Syntax error"

**Fix:** Run SQL statements one at a time in phpMyAdmin

### Issue: Still getting column errors

**Fix:** 
1. Verify migration ran successfully
2. Check `DESCRIBE shops;` shows new columns
3. Restart Node.js app
4. Clear browser cache

## Quick SQL (Copy & Paste)

Just run this in phpMyAdmin SQL tab:

```sql
ALTER TABLE shops ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT FALSE;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS address VARCHAR(255);
ALTER TABLE shops ADD COLUMN IF NOT EXISTS city VARCHAR(100);
ALTER TABLE shops ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
ALTER TABLE shops ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8);
ALTER TABLE shops ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8);
ALTER TABLE shops ADD COLUMN IF NOT EXISTS opening_hours TEXT;

CREATE INDEX idx_shops_public ON shops(is_public, subscription_status);
CREATE INDEX idx_shops_city ON shops(city);
CREATE INDEX idx_shops_location ON shops(latitude, longitude);
```

## Summary

1. ✅ Run migration (SSH, Terminal, or phpMyAdmin)
2. ✅ Verify columns added (`DESCRIBE shops;`)
3. ✅ Test API endpoints
4. ✅ Enable public access for your shop
5. ✅ Test search page
6. ✅ Done!

---

**After running the migration, all the column errors will be fixed!**
