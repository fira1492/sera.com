# 🔧 Fix 404 Image Errors

## Problem

You're seeing 404 errors for:
- `https://www.sera-inventory.com/logs.png` - 404
- `https://www.sera-inventory.com/11` - 404

These are image/file requests that don't exist on the server.

## Root Causes

### 1. Missing Upload Folder
The `public/uploads/` folder doesn't exist on production server.

### 2. Wrong Image URLs
Images might have incorrect URLs stored in database.

### 3. Local Images Not on Production
Images uploaded locally aren't on the production server.

---

## ✅ Solutions

### Solution 1: Create Upload Folders on Server

**Via cPanel File Manager:**
1. Log into cPanel
2. File Manager
3. Navigate to `~/backend/public/`
4. Create folder: `uploads`
5. Inside `uploads`, create:
   - `products/`
   - `shops/`
   - `receipts/`
6. Set permissions: 755 for all folders

**Via SSH (if available):**
```bash
cd ~/backend/public
mkdir -p uploads/products uploads/shops uploads/receipts
chmod -R 755 uploads
```

### Solution 2: Fix Image URLs in Database

**Check what URLs are stored:**
```sql
-- Check product images
SELECT id, name, image_url 
FROM products 
WHERE image_url IS NOT NULL 
LIMIT 10;

-- Check shop logos
SELECT id, name, logo_url 
FROM shops 
WHERE logo_url IS NOT NULL 
LIMIT 10;
```

**Fix incorrect URLs:**
```sql
-- If URLs are wrong, update them
-- Example: Change localhost to production domain
UPDATE products 
SET image_url = REPLACE(image_url, 'http://localhost:5000', 'https://sera-inventory.com')
WHERE image_url LIKE '%localhost%';

UPDATE shops 
SET logo_url = REPLACE(logo_url, 'http://localhost:5000', 'https://sera-inventory.com')
WHERE logo_url LIKE '%localhost%';

-- Remove invalid URLs
UPDATE products SET image_url = NULL WHERE image_url = 'https://www.sera-inventory.com/11';
UPDATE shops SET logo_url = NULL WHERE logo_url = 'https://www.sera-inventory.com/logs.png';
```

### Solution 3: Re-upload Images on Production

Since images are stored locally, you need to:

**Option A: Upload via Dashboard**
1. Log into production site
2. Go to Dashboard
3. Edit each product
4. Re-upload images
5. Save

**Option B: Transfer Files via FTP**
1. Download images from local: `backend/public/uploads/`
2. Upload to production: `~/backend/public/uploads/`
3. Keep same folder structure

**Option C: Use Cloud Storage (Recommended)**
- Use Cloudinary, AWS S3, or similar
- Images stored in cloud, not on server
- Automatic CDN delivery
- No need to transfer files

---

## Prevent Future Issues

### 1. Update Upload Middleware

Make sure uploads go to correct folder:

```javascript
// deploy_package/backend/middleware/uploadMiddleware.js
const uploadDir = path.join(__dirname, '../public/uploads');

// Create subfolders
const productDir = path.join(uploadDir, 'products');
const shopDir = path.join(uploadDir, 'shops');

if (!fs.existsSync(productDir)) {
    fs.mkdirSync(productDir, { recursive: true });
}
if (!fs.existsSync(shopDir)) {
    fs.mkdirSync(shopDir, { recursive: true });
}
```

### 2. Add Default Placeholder

Show placeholder when image missing:

```javascript
// In frontend
<img 
    src={product.image_url || '/placeholder.png'} 
    alt={product.name}
    onError={(e) => {
        e.target.src = '/placeholder.png';
    }}
/>
```

### 3. Validate URLs Before Saving

```javascript
// In backend
const isValidUrl = (url) => {
    try {
        new URL(url);
        return url.startsWith('http://') || url.startsWith('https://');
    } catch {
        return false;
    }
};

// Before saving
if (image_url && !isValidUrl(image_url)) {
    image_url = null;
}
```

---

## Quick Fix Commands

### Run in phpMyAdmin:

```sql
-- 1. Check for invalid URLs
SELECT 'products' as table_name, id, name, image_url as url
FROM products 
WHERE image_url IS NOT NULL 
AND (image_url NOT LIKE 'https://sera-inventory.com%' OR image_url LIKE '%/11' OR image_url LIKE '%logs.png')
UNION ALL
SELECT 'shops' as table_name, id, name, logo_url as url
FROM shops 
WHERE logo_url IS NOT NULL 
AND (logo_url NOT LIKE 'https://sera-inventory.com%' OR logo_url LIKE '%/11' OR logo_url LIKE '%logs.png');

-- 2. Clean up invalid URLs
UPDATE products SET image_url = NULL 
WHERE image_url IS NOT NULL 
AND (
    image_url NOT LIKE 'https://sera-inventory.com/api/uploads/%' 
    OR image_url LIKE '%/11' 
    OR image_url LIKE '%logs.png'
);

UPDATE shops SET logo_url = NULL 
WHERE logo_url IS NOT NULL 
AND (
    logo_url NOT LIKE 'https://sera-inventory.com/api/uploads/%' 
    OR logo_url LIKE '%/11' 
    OR logo_url LIKE '%logs.png'
);

-- 3. Verify cleanup
SELECT COUNT(*) as invalid_product_images 
FROM products 
WHERE image_url IS NOT NULL 
AND image_url NOT LIKE 'https://sera-inventory.com/api/uploads/%';

SELECT COUNT(*) as invalid_shop_logos 
FROM shops 
WHERE logo_url IS NOT NULL 
AND logo_url NOT LIKE 'https://sera-inventory.com/api/uploads/%';
```

---

## Checklist

- [ ] Create `~/backend/public/uploads/` folder
- [ ] Create subfolders: `products/`, `shops/`, `receipts/`
- [ ] Set permissions to 755
- [ ] Run SQL to check invalid URLs
- [ ] Clean up invalid URLs in database
- [ ] Re-upload images on production
- [ ] Test image upload on production
- [ ] Verify images display correctly

---

## Test After Fix

1. **Upload Test:**
   - Go to Dashboard
   - Add new product
   - Upload image
   - Save
   - Check if image displays ✅

2. **URL Test:**
   - Right-click on product image
   - Copy image URL
   - Should be: `https://sera-inventory.com/api/uploads/logo-XXXXX.jpg`
   - Open URL in new tab
   - Should display image ✅

3. **Database Test:**
   ```sql
   SELECT image_url FROM products WHERE image_url IS NOT NULL LIMIT 1;
   ```
   - Should return valid URL ✅

---

## Summary

The 404 errors are because:
1. Upload folder doesn't exist on server
2. Invalid URLs in database
3. Local images not transferred to production

Fix by:
1. Creating upload folders
2. Cleaning invalid URLs
3. Re-uploading images on production

For long-term solution, consider using cloud storage (Cloudinary, S3) instead of local file storage.
