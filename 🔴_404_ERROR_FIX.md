# 🔴 Fix 404 Error - Public Routes Not Found

## Problem
Getting 404 errors when accessing:
- `https://sera-inventory.com/api/public/categories`
- `https://sera-inventory.com/api/public/cities`

## Root Cause
The public routes are NOT deployed on your production backend yet. The code exists locally but hasn't been uploaded to the server.

## Solution

### Step 1: Verify Backend Status
Run: `TEST_BACKEND.bat`

This will test all public endpoints and show if they exist.

### Step 2: Deploy Backend with Public Routes

The backend on `sera-inventory.com` needs to include:
1. ✅ `routes/publicRoutes.js` - Route definitions
2. ✅ `controllers/publicController.js` - Business logic
3. ✅ Database migration for public shop info

### Step 3: Deploy to Production

**Option A: Full Deployment**
```bash
1. Run: BUILD_AND_PACKAGE.bat
2. Upload sera_deployment.zip to cPanel
3. Extract in public_html
4. Setup Node.js app
5. Run database migration
6. Restart backend
```

**Option B: Update Existing Backend**
```bash
1. Upload these files to your server:
   - deploy_package/backend/routes/publicRoutes.js
   - deploy_package/backend/controllers/publicController.js
   
2. SSH into server:
   cd ~/public_html/backend
   
3. Restart Node.js app in cPanel
```

### Step 4: Run Database Migration

The public routes need database columns:
```bash
# On server, run:
node run_public_shop_migration.js
```

This adds:
- `is_public` column to shops table
- `address`, `city`, `phone` columns
- `latitude`, `longitude` for location
- `opening_hours` column

### Step 5: Verify Deployment

Test endpoints:
```bash
curl https://sera-inventory.com/api/health
curl https://sera-inventory.com/api/public/categories
curl https://sera-inventory.com/api/public/cities
```

Should return JSON, not 404.

## Temporary Workaround

While deploying backend, you can test locally:

1. **Start local backend:**
   ```bash
   cd deploy_package/backend
   npm install
   node server.js
   ```

2. **Update search page to use local backend:**
   ```javascript
   // In client/app/search/page.js
   const API_URL = 'http://localhost:5000/api';
   ```

3. **Test locally:**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

## Files Needed on Production

### Backend Files:
```
backend/
├── routes/
│   └── publicRoutes.js          ✅ Must have
├── controllers/
│   └── publicController.js      ✅ Must have
├── server.js                    ✅ Must register routes
└── package.json                 ✅ Dependencies
```

### Database:
```sql
-- Run this migration:
database/migrations/add_public_shop_info.sql
```

### Server Configuration:
```javascript
// In server.js, must have:
const publicRoutes = require('./routes/publicRoutes');
app.use('/api/public', publicRoutes);
```

## Check Production Backend

### 1. Check if routes are registered:
```bash
# SSH into server
cd ~/public_html/backend
grep -r "publicRoutes" server.js
```

Should show:
```javascript
const publicRoutes = require('./routes/publicRoutes');
app.use('/api/public', publicRoutes);
```

### 2. Check if files exist:
```bash
ls -la routes/publicRoutes.js
ls -la controllers/publicController.js
```

### 3. Check Node.js app status:
- Go to cPanel → Setup Node.js App
- Check if app is running
- Check logs for errors

### 4. Check database:
```sql
DESCRIBE shops;
-- Should show: is_public, address, city, phone, latitude, longitude
```

## Common Issues

### Issue 1: Routes not registered
**Fix:** Add to server.js:
```javascript
const publicRoutes = require('./routes/publicRoutes');
app.use('/api/public', publicRoutes);
```

### Issue 2: Files missing
**Fix:** Upload missing files from deploy_package/backend/

### Issue 3: Database columns missing
**Fix:** Run migration:
```bash
node run_public_shop_migration.js
```

### Issue 4: .htaccess routing
**Fix:** Ensure .htaccess has:
```apache
RewriteRule ^api/(.*)$ http://localhost:5000/api/$1 [P,L]
```

## Quick Deploy Checklist

- [ ] Backend files uploaded
- [ ] publicRoutes.js exists
- [ ] publicController.js exists
- [ ] Routes registered in server.js
- [ ] Database migration run
- [ ] Node.js app restarted
- [ ] Test endpoints return JSON
- [ ] Frontend can access API

## Next Steps

1. **Test backend:** Run `TEST_BACKEND.bat`
2. **If 404:** Deploy backend with public routes
3. **Run migration:** Add database columns
4. **Restart app:** In cPanel Node.js interface
5. **Test again:** Should work!

---

**The frontend code is correct. The backend needs to be deployed with public routes!**
