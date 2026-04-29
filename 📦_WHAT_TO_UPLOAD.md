# 📦 What to Upload to cPanel

## Files Changed (Upload These)

### Backend Files (Upload to ~/backend/)

1. **Controllers** (~/backend/controllers/):
   - `authController.js` - Fixed phone number saving during registration
   - `publicController.js` - Added like functionality, includes opening_hours in search
   - `shopController.js` - No changes needed (already correct)

2. **Routes** (~/backend/routes/):
   - `publicRoutes.js` - Added like endpoints

3. **No other backend files changed**

### Frontend Files (Upload to ~/public_html/)

1. **Search Page**:
   - `client/out/search/` - Updated search page with opening hours and like count

2. **Shop Settings Page**:
   - `client/out/settings/shop/` - Improved location detection

3. **All other Next.js static files** in `client/out/`

---

## Quick Upload Method

### Option 1: Upload Specific Files Only

**Backend (3 files):**
```
deploy_package/backend/controllers/authController.js
deploy_package/backend/controllers/publicController.js
deploy_package/backend/routes/publicRoutes.js
```

Upload to:
```
~/backend/controllers/authController.js
~/backend/controllers/publicController.js
~/backend/routes/publicRoutes.js
```

**Frontend (rebuild required):**
```bash
cd client
npm run build
```

Then upload entire `client/out/` folder to `~/public_html/`

### Option 2: Use Deployment Script

Run this on your local machine:
```bash
BUILD_AND_PACKAGE.bat
```

This creates `deploy_package.zip` with everything ready to upload.

---

## Step-by-Step Deployment

### Step 1: Run SQL Migration

1. Open cPanel → phpMyAdmin
2. Select your database
3. Click "SQL" tab
4. Copy ALL SQL from `🚀_DEPLOY_ALL_CHANGES.sql`
5. Paste and click "Go"
6. Verify success (should see "Query OK" messages)

### Step 2: Upload Backend Files

**Method A: File Manager**
1. cPanel → File Manager
2. Navigate to `~/backend/controllers/`
3. Upload the 2 controller files (replace existing)
4. Navigate to `~/backend/routes/`
5. Upload `publicRoutes.js` (replace existing)

**Method B: FTP**
1. Connect via FTP client
2. Upload files to correct locations
3. Overwrite existing files

### Step 3: Upload Frontend Files

1. Build frontend locally:
```bash
cd client
npm run build
```

2. Upload `client/out/` contents to `~/public_html/`
   - Can use File Manager or FTP
   - Replace all existing files

### Step 4: Restart Node.js App

1. cPanel → Setup Node.js App
2. Find your app
3. Click "Restart"
4. Wait 10 seconds

### Step 5: Clear Browser Cache

1. Open browser
2. Press Ctrl+Shift+Delete
3. Clear cache
4. Or use Incognito mode

---

## Verification

### Test 1: Database Migration
Run this in phpMyAdmin:
```sql
-- Should return 7 rows
SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'shops' 
AND COLUMN_NAME IN ('address', 'city', 'phone', 'latitude', 'longitude', 'is_public', 'opening_hours');

-- Should return 1 row
SHOW TABLES LIKE 'product_likes';
```

### Test 2: Phone Number on Registration
1. Register a new test account
2. Enter phone number
3. Login
4. Go to Shop Settings
5. Phone number should be pre-filled ✅

### Test 3: Opening Hours in Search
1. Go to Shop Settings
2. Enter opening hours
3. Save
4. Go to public search: https://sera-inventory.com/search
5. Search for your products
6. Opening hours should appear ✅

### Test 4: Like Count
1. Check any product in search
2. If it has likes, should see "❤️ X" badge ✅

### Test 5: Location Detection
1. Go to Shop Settings
2. Click "Auto-Detect Location"
3. Should show accuracy warning if > 100m ✅
4. Should detect city automatically ✅
5. "Pick on Map" button should open Google Maps ✅

---

## File Sizes (Approximate)

- `authController.js` - ~15 KB
- `publicController.js` - ~12 KB
- `publicRoutes.js` - ~1 KB
- Frontend `out/` folder - ~50-100 MB

---

## Troubleshooting

### SQL Errors
**Error: "Column already exists"**
✅ This is OK! It means the column was already added. Continue with the rest.

**Error: "Table doesn't exist"**
❌ Wrong database selected. Select the correct database.

### Upload Errors
**Error: "Permission denied"**
- Check folder permissions
- Use File Manager instead of FTP
- Contact hosting support

**Error: "File too large"**
- Upload in smaller batches
- Use FTP instead of File Manager
- Compress files first

### App Not Working After Upload
1. Check Node.js app is running (cPanel)
2. Check for errors in logs (Setup Node.js App → Show Logs)
3. Clear browser cache
4. Restart Node.js app again
5. Check file permissions (should be 644 for files, 755 for folders)

---

## Rollback (If Something Goes Wrong)

### Rollback Database
```sql
-- Remove new columns (if needed)
ALTER TABLE shops DROP COLUMN IF EXISTS opening_hours;
ALTER TABLE products DROP COLUMN IF EXISTS like_count;
DROP TABLE IF EXISTS product_likes;
```

### Rollback Files
1. Re-upload old files from backup
2. Or restore from cPanel backup
3. Restart Node.js app

---

## Quick Checklist

- [ ] Run SQL migration in phpMyAdmin
- [ ] Verify SQL ran successfully (check verification queries)
- [ ] Upload 3 backend files
- [ ] Build frontend (`npm run build`)
- [ ] Upload frontend `out/` folder
- [ ] Restart Node.js app in cPanel
- [ ] Clear browser cache
- [ ] Test registration with phone number
- [ ] Test shop settings location detection
- [ ] Test public search opening hours
- [ ] Test like count display

---

## Summary

**SQL**: 1 file (`🚀_DEPLOY_ALL_CHANGES.sql`)  
**Backend**: 3 files (2 controllers, 1 route)  
**Frontend**: Entire `out/` folder  
**Time**: ~10-15 minutes  

All changes are backward compatible - existing data won't be affected!
