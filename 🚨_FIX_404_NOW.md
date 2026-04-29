# 🚨 Fix 404 Error - Deploy Backend NOW

## The Problem (You Found It!)

```
❌ GET https://sera-inventory.com/api/public/cities 404 (Not Found)
❌ GET https://sera-inventory.com/api/public/categories 404 (Not Found)
```

**What this means:**
- Your backend at `sera-inventory.com` does NOT have the public routes
- The code exists locally but NOT on production server
- You need to DEPLOY the backend

## The Solution (3 Steps)

### Step 1: Test What's Missing

Open your browser and go to:
```
https://sera-inventory.com/api/health
```

**If this works (200 OK):**
- ✅ Backend is running
- ❌ But missing public routes
- 👉 Upload missing files

**If this fails (404 or error):**
- ❌ Backend not running at all
- 👉 Deploy entire backend

### Step 2: Upload Missing Backend Files

You need to upload these files to your cPanel server:

```
📁 Files to Upload:
├── backend/routes/publicRoutes.js
├── backend/controllers/publicController.js
└── backend/server.js (replace existing)
```

**How to Upload:**

1. **Login to cPanel**
2. **Go to File Manager**
3. **Navigate to:** `public_html/backend/`
4. **Upload these files:**
   - From: `deploy_package/backend/routes/publicRoutes.js`
   - To: `public_html/backend/routes/publicRoutes.js`
   
   - From: `deploy_package/backend/controllers/publicController.js`
   - To: `public_html/backend/controllers/publicController.js`
   
   - From: `deploy_package/backend/server.js`
   - To: `public_html/backend/server.js` (replace)

### Step 3: Restart Node.js App

1. **Go to cPanel**
2. **Find:** "Setup Node.js App" or "Node.js Selector"
3. **Click:** Your application
4. **Click:** "Restart" button
5. **Wait:** 10-15 seconds

### Step 4: Test Again

Open browser and test:
```
https://sera-inventory.com/api/public/categories
https://sera-inventory.com/api/public/cities
```

**Should return JSON like:**
```json
{
  "success": true,
  "categories": [...]
}
```

## Quick Upload Method

If you have SSH access:

```bash
# Connect to server
ssh your-username@sera-inventory.com

# Navigate to backend
cd ~/public_html/backend

# Upload files (use FileZilla or cPanel File Manager)
# Then restart:
touch tmp/restart.txt
```

## Or Use Full Deployment

If you want to deploy everything properly:

```bash
# On your local machine:
BUILD_AND_PACKAGE.bat

# This creates: sera_deployment.zip

# Then:
1. Upload sera_deployment.zip to cPanel
2. Extract in public_html/
3. Restart Node.js app
```

## Verify Backend Has Routes

After uploading, check if files exist on server:

**Via cPanel File Manager:**
```
public_html/backend/routes/publicRoutes.js ← Should exist
public_html/backend/controllers/publicController.js ← Should exist
```

**Via SSH:**
```bash
ls -la ~/public_html/backend/routes/publicRoutes.js
ls -la ~/public_html/backend/controllers/publicController.js
```

## Check server.js Has Routes Registered

Open `public_html/backend/server.js` and verify it has:

```javascript
const publicRoutes = require('./routes/publicRoutes');
app.use('/api/public', publicRoutes);
```

If missing, add these lines after other route registrations.

## Database Migration

After uploading files, run migration:

```bash
# Via SSH:
cd ~/public_html/backend
node run_public_shop_migration.js

# Or via phpMyAdmin:
ALTER TABLE shops ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT FALSE;
ALTER TABLE shops ADD COLUMN IF NOT EXISTS address VARCHAR(255);
ALTER TABLE shops ADD COLUMN IF NOT EXISTS city VARCHAR(100);
ALTER TABLE shops ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
```

## Final Test

```bash
# Test all endpoints:
curl https://sera-inventory.com/api/health
curl https://sera-inventory.com/api/public/categories
curl https://sera-inventory.com/api/public/cities
curl https://sera-inventory.com/api/public/shops
```

All should return 200 OK with JSON!

## If Still 404

### Check 1: Node.js App Running?
- cPanel → Setup Node.js App
- Status should be "Running"
- If not, click "Start"

### Check 2: Files Uploaded?
- Check files exist in correct location
- Check file permissions (644 for files, 755 for folders)

### Check 3: .htaccess Routing?
Check `public_html/.htaccess` has:
```apache
RewriteRule ^api/(.*)$ http://localhost:5000/api/$1 [P,L]
```

### Check 4: Port Correct?
Check your Node.js app is running on port 5000 (or whatever port is in .htaccess)

## Summary

The fix is simple:
1. ✅ Upload backend files (routes + controllers)
2. ✅ Restart Node.js app
3. ✅ Test endpoints
4. ✅ Should work!

---

**Your frontend code is perfect. Just deploy the backend! 🚀**
