# 🎯 Fix Image 404 Errors - Complete Guide

## Current Status

✅ Search page updated to show placeholders for missing images  
❌ Invalid URLs still in database (causing 404 errors)  
❌ Frontend not rebuilt/deployed yet  
❌ Upload folders may not exist on production  

---

## Step 1: Clean Database (Run in phpMyAdmin)

1. Open cPanel → phpMyAdmin
2. Select your database: `serainve_sera_inventory`
3. Click "SQL" tab
4. Copy and paste this SQL:

```sql
-- Remove invalid image URLs
UPDATE products 
SET image_url = NULL 
WHERE image_url IS NOT NULL 
AND (
    image_url LIKE '%/11' 
    OR image_url LIKE '%logs.png'
    OR image_url NOT LIKE 'https://sera-inventory.com/api/uploads/%'
);

UPDATE shops 
SET logo_url = NULL 
WHERE logo_url IS NOT NULL 
AND (
    logo_url LIKE '%/11' 
    OR logo_url LIKE '%logs.png'
    OR logo_url NOT LIKE 'https://sera-inventory.com/api/uploads/%'
);

-- Verify cleanup
SELECT 'Products with images' as info, COUNT(*) as count
FROM products WHERE image_url IS NOT NULL;

SELECT 'Shops with logos' as info, COUNT(*) as count
FROM shops WHERE logo_url IS NOT NULL;
```

5. Click "Go"
6. Should see "Query OK" messages ✅

---

## Step 2: Create Upload Folders on Server

### Via cPanel File Manager:

1. cPanel → File Manager
2. Navigate to: `backend/public/`
3. Click "New Folder" → Name: `uploads`
4. Open `uploads` folder
5. Create 3 subfolders:
   - `products`
   - `shops`
   - `receipts`
6. Select `uploads` folder → Right-click → Permissions → Set to `755`
7. Do the same for all 3 subfolders (755 permissions)

### Folder Structure Should Look Like:
```
~/backend/
  └── public/
      └── uploads/
          ├── products/
          ├── shops/
          └── receipts/
```

---

## Step 3: Rebuild Frontend

On your local machine:

```bash
cd client
npm run build
```

This creates the `client/out/` folder with updated search page.

---

## Step 4: Deploy Frontend to cPanel

### Method A: File Manager (Recommended)

1. cPanel → File Manager
2. Navigate to: `public_html`
3. Select ALL files/folders in `public_html`
4. Click "Delete" (backup first if needed)
5. Go back to your local machine
6. Compress `client/out/` contents (NOT the out folder itself, just contents)
7. Upload the ZIP to `public_html`
8. Extract in cPanel
9. Delete the ZIP file

### Method B: FTP

1. Connect via FTP to your server
2. Navigate to `public_html`
3. Delete all existing files
4. Upload contents of `client/out/` folder
5. Wait for upload to complete

---

## Step 5: Restart Backend

1. cPanel → Setup Node.js App
2. Find your app (Application Root: `backend`)
3. Click "Restart"
4. Wait 10 seconds

---

## Step 6: Test

1. Clear browser cache (Ctrl+Shift+Delete) or use Incognito
2. Go to: https://sera-inventory.com/search
3. Search for products
4. Products without images should show placeholder ✅
5. No 404 errors in browser console ✅

---

## Step 7: Re-upload Product Images

Now users can add images properly:

1. Login to: https://sera-inventory.com/login
2. Go to Dashboard
3. Click "Edit" on any product
4. Click "Upload Image"
5. Select image file
6. Wait for upload
7. Click "Save"
8. Image should display correctly ✅

---

## Verification Checklist

- [ ] SQL ran successfully (no invalid URLs remain)
- [ ] Upload folders created: `~/backend/public/uploads/products/`
- [ ] Folder permissions set to 755
- [ ] Frontend rebuilt locally (`npm run build`)
- [ ] Frontend deployed to `~/public_html/`
- [ ] Backend restarted in cPanel
- [ ] Browser cache cleared
- [ ] Search page shows placeholders (no 404 errors)
- [ ] Can upload new product images
- [ ] Uploaded images display correctly

---

## Common Issues

### Issue: Still seeing 404 errors
**Solution:** Clear browser cache completely or use Incognito mode

### Issue: Can't upload images
**Solution:** 
- Check upload folder exists: `~/backend/public/uploads/products/`
- Check permissions are 755
- Check backend is running (cPanel → Setup Node.js App)

### Issue: Images upload but don't display
**Solution:**
- Check URL in database: Should be `https://sera-inventory.com/api/uploads/products/filename.jpg`
- Check file exists on server: `~/backend/public/uploads/products/filename.jpg`
- Check .htaccess is routing `/api/uploads/` correctly

### Issue: Frontend not updating
**Solution:**
- Make sure you uploaded contents of `out/` folder, not the `out/` folder itself
- Clear browser cache completely
- Check files uploaded to correct location: `~/public_html/`

---

## Quick Test Commands

### Check Database (phpMyAdmin):
```sql
-- Should return 0 rows (no invalid URLs)
SELECT id, name, image_url 
FROM products 
WHERE image_url IS NOT NULL 
AND image_url NOT LIKE 'https://sera-inventory.com/api/uploads/%';
```

### Check Upload Folder (cPanel File Manager):
Navigate to: `backend/public/uploads/products/`  
Should exist and have 755 permissions ✅

### Check Frontend (Browser):
Open: https://sera-inventory.com/search  
View Page Source → Should see updated HTML ✅  
Console → Should have NO 404 errors ✅

---

## Summary

The fix involves:
1. **Database**: Remove invalid URLs (products/shops will show placeholders)
2. **Server**: Create upload folders with correct permissions
3. **Frontend**: Rebuild and deploy updated search page
4. **Backend**: Restart to ensure everything loads correctly
5. **Images**: Users re-upload images via Dashboard

After these steps, the search page will work perfectly with placeholders for missing images and proper display for uploaded images!

---

## Time Required

- SQL cleanup: 2 minutes
- Create folders: 3 minutes
- Rebuild frontend: 2 minutes
- Deploy frontend: 5-10 minutes
- Testing: 5 minutes

**Total: ~15-20 minutes**

---

## Need Help?

If you encounter any issues:
1. Check browser console for errors (F12)
2. Check cPanel error logs (Setup Node.js App → Show Logs)
3. Verify each step in the checklist above
4. Make sure you're using Incognito mode to avoid cache issues
