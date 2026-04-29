# 🖼️ Fix Logo 404 Error

## The Problem

```
GET https://sera-inventory.com/api/uploads/logo-1767985107090-189174989.jpg 404 (Not Found)
```

The logo file doesn't exist on the production server.

## Why This Happens

1. ❌ Logo uploaded locally but not on production
2. ❌ `public/uploads` folder missing on production
3. ❌ File not transferred during deployment

## Solution

### Option 1: Re-upload Logo on Production

1. **Login to your production site**
2. **Go to Shop Settings**
3. **Upload logo again**
4. **Save**

The logo will be uploaded to production server.

### Option 2: Create Missing Folders on Server

Via cPanel File Manager or SSH:

```bash
# Create upload directories
mkdir -p ~/public_html/backend/public/uploads/shops
mkdir -p ~/public_html/backend/public/uploads/products
mkdir -p ~/public_html/backend/public/uploads/receipts

# Set permissions
chmod 755 ~/public_html/backend/public
chmod 755 ~/public_html/backend/public/uploads
chmod 755 ~/public_html/backend/public/uploads/*
```

### Option 3: Copy Logo from Local to Production

If you have the logo locally:

1. **Find logo file locally:**
   - Location: `deploy_package/backend/public/uploads/logo-1767985107090-189174989.jpg`

2. **Upload via cPanel:**
   - Go to File Manager
   - Navigate to: `public_html/backend/public/uploads/`
   - Upload the logo file

3. **Or via FTP/SFTP:**
   - Connect to server
   - Upload to: `/home/serainve/backend/public/uploads/`

### Option 4: Remove Logo Reference

If you don't need the logo:

1. **Login to production**
2. **Go to Shop Settings**
3. **Remove/clear logo**
4. **Save**

Or via database:

```sql
UPDATE shops SET logo_url = NULL WHERE id = YOUR_SHOP_ID;
```

## Prevent This in Future

### 1. Include Uploads in Deployment

Update `BUILD_AND_PACKAGE.bat` to include uploads:

```batch
echo Copying uploads folder...
if exist deploy_package\backend\public\uploads (
    xcopy /E /I /Y deploy_package\backend\public\uploads\*.* cpanel_deploy\backend\public\uploads
)
```

### 2. Use Cloud Storage

Instead of local file storage, use cloud storage:
- AWS S3
- Cloudinary
- ImgBB
- Google Cloud Storage

This way files are accessible from anywhere.

### 3. Backup Uploads Regularly

```bash
# Backup uploads folder
tar -czf uploads-backup-$(date +%Y%m%d).tar.gz ~/public_html/backend/public/uploads/
```

## Quick Fix (Recommended)

**Just re-upload the logo on production:**

1. Login to: `https://sera-inventory.com`
2. Dashboard → Settings → Shop Settings
3. Upload logo again
4. Save

Done! The 404 will be fixed.

## Check if Folder Exists

Via SSH:
```bash
ls -la ~/public_html/backend/public/uploads/
```

Should show:
```
drwxr-xr-x shops/
drwxr-xr-x products/
drwxr-xr-x receipts/
```

If not, create them:
```bash
mkdir -p ~/public_html/backend/public/uploads/{shops,products,receipts}
chmod -R 755 ~/public_html/backend/public
```

## Summary

**Quickest fix:** Re-upload logo on production site

**Permanent fix:** 
1. Create upload folders on server
2. Set proper permissions
3. Re-upload logo

---

**The logo will work after re-uploading it on production!**
