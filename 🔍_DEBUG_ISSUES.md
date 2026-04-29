# 🔍 Debug Issues

## Problems Identified from Screenshots

### 1. POS Page - No Like Count Showing
**Screenshot shows**: Products display normally but no like count badge visible

**Possible causes**:
1. ❌ `like_count` column doesn't exist in database
2. ❌ Backend not returning `like_count` 
3. ❌ Frontend code has error
4. ❌ All products have 0 likes

### 2. Search Page - No Shop Logo Showing
**Screenshot shows**: Shop cards display but no shop logos

**Possible causes**:
1. ❌ `logo_url` column doesn't exist in shops table
2. ❌ Backend not returning `shop_logo_url`
3. ❌ Shops don't have logos uploaded
4. ❌ Frontend code has error

## Step-by-Step Debug

### Step 1: Check Database Columns

Run this SQL in phpMyAdmin:

```sql
-- Check if like_count exists in products table
SHOW COLUMNS FROM products LIKE 'like_count';

-- Check if logo_url exists in shops table  
SHOW COLUMNS FROM shops LIKE 'logo_url';

-- Check actual data
SELECT id, name, like_count FROM products LIMIT 5;
SELECT id, name, logo_url FROM shops LIMIT 5;
```

**Expected results**:
- `like_count` column should exist (INT, default 0)
- `logo_url` column should exist (VARCHAR)
- Some products might have like_count > 0
- Some shops might have logo_url values

### Step 2: Check Backend Response

Open browser DevTools (F12) → Network tab

**For POS**:
1. Go to POS page
2. Look for request to `/api/products`
3. Check response - should include `like_count` field

**For Search**:
1. Go to search page
2. Search for products
3. Look for request to `/api/public/search`
4. Check response - should include `shop_logo_url` field

### Step 3: Check Frontend Console

Open browser console (F12) → Console tab

Look for JavaScript errors like:
- `Cannot read property 'like_count' of undefined`
- `shop_logo_url is not defined`
- Any React rendering errors

## Quick Fixes

### Fix 1: Run Database Migration

If columns don't exist, run this SQL:

```sql
-- Add like_count to products
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0;

-- Add logo_url to shops (if missing)
ALTER TABLE shops 
ADD COLUMN IF NOT EXISTS logo_url VARCHAR(500) DEFAULT NULL;

-- Verify
SHOW COLUMNS FROM products LIKE 'like_count';
SHOW COLUMNS FROM shops LIKE 'logo_url';
```

### Fix 2: Test Backend Directly

Test if backend returns the fields:

**Test products API**:
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" https://sera-inventory.com/api/products
```

Should return:
```json
{
  "success": true,
  "products": [
    {
      "id": 1,
      "name": "Product Name",
      "like_count": 0,  // ← Should be here
      ...
    }
  ]
}
```

**Test search API**:
```bash
curl https://sera-inventory.com/api/public/search?query=phone
```

Should return:
```json
{
  "success": true,
  "products": [
    {
      "id": 1,
      "name": "iPhone",
      "shop_logo_url": "https://...",  // ← Should be here
      ...
    }
  ]
}
```

### Fix 3: Clear Cache

Sometimes browser cache causes issues:

1. Hard refresh: `Ctrl + Shift + R`
2. Clear cache: `Ctrl + Shift + Delete`
3. Or use Incognito mode

### Fix 4: Restart Backend

If backend code was updated but not restarted:

1. Go to cPanel → Setup Node.js App
2. Click "Restart" button
3. Wait 10 seconds
4. Test again

## Most Likely Issue

Based on the screenshots, the most likely issue is:

**The database columns don't exist yet!**

You need to run the SQL migration first:

```sql
-- Run this in phpMyAdmin
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0;

ALTER TABLE shops 
ADD COLUMN IF NOT EXISTS logo_url VARCHAR(500) DEFAULT NULL;
```

Then restart the backend and refresh the frontend.

## Verification Checklist

- [ ] Database columns exist (`like_count`, `logo_url`)
- [ ] Backend returns the fields in API response
- [ ] Frontend code has no console errors
- [ ] Browser cache cleared
- [ ] Backend restarted after code changes
- [ ] Frontend rebuilt and uploaded

## Next Steps

1. **First**: Check database columns
2. **Second**: Check backend API response
3. **Third**: Check frontend console errors
4. **Fourth**: Clear cache and test

Let me know what you find!
