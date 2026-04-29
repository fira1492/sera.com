# 🎯 START HERE - Fix Shop Logo & Like Count

## The Problem

You're seeing:
- ❌ POS page: No like count on products
- ❌ Search page: No shop logos

## The Root Cause

**The database columns don't exist!**

The backend code is correct, but the database is missing:
- `products.like_count` column
- `shops.logo_url` column

## The Fix (3 Simple Steps)

### Step 1: Run This SQL ⭐

1. Open **phpMyAdmin** in cPanel
2. Select your database
3. Click **SQL** tab
4. Paste this:

```sql
ALTER TABLE products ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS logo_url VARCHAR(500) DEFAULT NULL;
```

5. Click **Go**

### Step 2: Restart Backend

1. cPanel → **Setup Node.js App**
2. Click **Restart**
3. Wait 10 seconds

### Step 3: Clear Cache

Press `Ctrl + Shift + R` to hard refresh

## Test It

### Test 1: Check Database
```sql
SHOW COLUMNS FROM products LIKE 'like_count';
SHOW COLUMNS FROM shops LIKE 'logo_url';
```

Should see both columns.

### Test 2: Test Backend API

Open `🧪_TEST_BACKEND_API.html` in browser and click the test buttons.

Should see:
- ✅ like_count field: EXISTS
- ✅ shop_logo_url field: EXISTS

### Test 3: Test Frontend

**POS Page**:
1. Login
2. Go to POS
3. Products should show like count (if they have likes)

**Search Page**:
1. Go to search
2. Search for products
3. Should see shop logos (if shops have logos uploaded)

## Still Not Working?

Read these files in order:
1. `⚡_FIX_EVERYTHING_STEP_BY_STEP.md` - Detailed guide
2. `🔍_DEBUG_ISSUES.md` - Debug checklist
3. `🔧_FIX_DATABASE_NOW.sql` - SQL to run

## Quick Checklist

- [ ] Run SQL to add columns
- [ ] Restart backend in cPanel
- [ ] Clear browser cache
- [ ] Test backend API
- [ ] Test POS page
- [ ] Test search page

That's it! 🎉
