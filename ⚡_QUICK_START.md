# ⚡ Quick Start - Test Locally

## The Issue

The backend won't start because it needs a `.env` file with proper configuration.

## Solution - Test Locally First

### Step 1: Start Backend

Run this script:
```bash
🚀_START_LOCAL_BACKEND.bat
```

This will:
- ✅ Create `.env` file automatically
- ✅ Generate secure JWT_SECRET
- ✅ Install dependencies
- ✅ Start backend on `http://localhost:5000`

### Step 2: Update Database Config

If you get database connection errors, edit `deploy_package/backend/.env`:

```env
DB_HOST=localhost
DB_USER=root           ← Your MySQL username
DB_PASSWORD=           ← Your MySQL password
DB_NAME=sera_inventory ← Your database name
DB_PORT=3306
```

### Step 3: Test Endpoints

Open browser and test:
```
http://localhost:5000/api/health
http://localhost:5000/api/public/categories
http://localhost:5000/api/public/cities
http://localhost:5000/api/public/shops
```

Should return JSON!

### Step 4: Update Frontend (Temporary)

Edit `client/app/search/page.js` line 28:
```javascript
// Change from:
const API_URL = 'https://sera-inventory.com/api';

// To:
const API_URL = 'http://localhost:5000/api';
```

### Step 5: Start Frontend

```bash
cd client
npm run dev
```

### Step 6: Test Search Page

Open: `http://localhost:3000/search`

Try:
- Searching for products
- Clicking "Browse All Shops"
- Filtering by category/city

### Step 7: If It Works Locally

1. **Restore production URL** in `client/app/search/page.js`:
```javascript
const API_URL = 'https://sera-inventory.com/api';
```

2. **Deploy to production:**
```bash
⚡_DEPLOY_BACKEND_ONLY.bat
```

3. **Upload to cPanel and restart**

## Quick Commands

### Start Backend Only:
```bash
🚀_START_LOCAL_BACKEND.bat
```

### Test Everything:
```bash
🧪_TEST_LOCALLY_FIRST.bat
```

### Deploy After Testing:
```bash
⚡_DEPLOY_BACKEND_ONLY.bat
```

## Common Issues

### Issue: "Cannot find module"
**Fix:** Run `npm install` in `deploy_package/backend/`

### Issue: Database connection error
**Fix:** Update database credentials in `.env` file

### Issue: Port 5000 already in use
**Fix:** Change PORT in `.env` to 5001 or another port

### Issue: JWT_SECRET error
**Fix:** The script generates this automatically now

## Summary

1. ✅ Run: `🚀_START_LOCAL_BACKEND.bat`
2. ✅ Update database config if needed
3. ✅ Test endpoints
4. ✅ Update frontend to use localhost
5. ✅ Test search page
6. ✅ If works, deploy to production!

---

**Start with: 🚀_START_LOCAL_BACKEND.bat**
