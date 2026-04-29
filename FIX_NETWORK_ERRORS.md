# Fix Network Errors - Quick Guide

## Problem
The frontend shows these errors:
- ❌ Failed to load cities: Network Error
- ❌ Failed to load categories: Network Error

## Root Cause
The **backend server is not running** on port 5000.

---

## Solution - Step by Step

### Step 1: Create Backend .env File

1. Navigate to `deploy_package/backend/`
2. Copy `.env.example` to `.env`:
   ```bash
   cd deploy_package/backend
   copy .env.example .env
   ```

3. Edit the `.env` file with your database credentials:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # Database Configuration
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=YOUR_MYSQL_PASSWORD
   DB_NAME=sera_inventory
   DB_PORT=3306

   # JWT Configuration (IMPORTANT: Generate a strong secret)
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_32chars_minimum
   JWT_EXPIRE=7d

   # Frontend URL (for CORS)
   CLIENT_URL=http://localhost:3000

   # Telegram Bot Configuration (Optional)
   TELEGRAM_BOT_TOKEN=your_telegram_bot_token_here
   ```

### Step 2: Generate Strong JWT Secret

Run this command to generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and replace `JWT_SECRET` value in your `.env` file.

### Step 3: Ensure MySQL is Running

Make sure your MySQL server is running:
- Open MySQL Workbench or
- Check Windows Services for MySQL

### Step 4: Create Database

Run this SQL command in MySQL:
```sql
CREATE DATABASE IF NOT EXISTS sera_inventory;
```

### Step 5: Start Backend Server

**Option A: Use the batch file**
```bash
# Double-click this file:
START_BACKEND_SERVER.bat
```

**Option B: Manual start**
```bash
cd deploy_package/backend
npm install
node server.js
```

You should see:
```
✅ Environment validation passed
✅ Database connected successfully
🚀 Server running on port 5000
```

### Step 6: Start Frontend Server

**Option A: Use the batch file**
```bash
# Double-click this file:
START_FRONTEND_SERVER.bat
```

**Option B: Manual start**
```bash
cd client
npm install
npm run dev
```

### Step 7: Test the Application

1. Open browser: http://localhost:3000
2. Click "Search" button in navigation
3. You should see the search page without errors

---

## Quick Start (Both Servers)

**Easiest Method:**
1. Double-click `START_BOTH_SERVERS.bat`
2. Wait for both servers to start
3. Open http://localhost:3000

---

## Troubleshooting

### Error: "JWT_SECRET is not configured"
**Fix**: Set a strong JWT_SECRET in `.env` file (minimum 32 characters)

### Error: "Database connection failed"
**Fix**: 
1. Check MySQL is running
2. Verify DB credentials in `.env`
3. Create the database: `CREATE DATABASE sera_inventory;`

### Error: "Port 5000 is already in use"
**Fix**: 
1. Find and kill the process using port 5000
2. Or change PORT in `.env` to 5001

### Error: "Cannot find module"
**Fix**: Run `npm install` in both backend and frontend directories

### Frontend still shows network errors
**Fix**:
1. Verify backend is running: http://localhost:5000/api/health
2. Check browser console for exact error
3. Verify `.env.local` in client folder has correct API URL

---

## Verify Backend is Running

Open this URL in browser:
```
http://localhost:5000/api/health
```

You should see:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-12-..."
}
```

## Verify Public API Works

Test the categories endpoint:
```
http://localhost:5000/api/public/categories
```

You should see:
```json
{
  "success": true,
  "categories": []
}
```

---

## Next Steps After Fixing

1. Run the database migration:
   ```bash
   node run_public_shop_migration.js
   ```

2. Add test data (shops with locations)

3. Test the search functionality

---

## Need More Help?

Check these files:
- `SECURITY_QUICK_REFERENCE.md` - Security setup guide
- `CPANEL_DEPLOYMENT_GUIDE.md` - Production deployment
- `START_BACKEND.md` - Detailed backend setup

---

**Last Updated**: December 2024
