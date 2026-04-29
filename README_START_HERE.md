# 🚀 START HERE - Fix Network Errors

## Your Current Problem

You're seeing these errors in the browser:
```
❌ Failed to load cities: Network Error
❌ Failed to load categories: Network Error
```

## Why This Happens

The **backend server is NOT running**. The frontend (Next.js) is trying to connect to `http://localhost:5000/api` but nothing is there.

---

## 🎯 Quick Fix (3 Steps)

### Step 1: Setup (One-time only)

Double-click this file:
```
QUICK_SETUP.bat
```

This will:
- Create `.env` files
- Install dependencies
- Prepare everything

**IMPORTANT**: After running, edit `deploy_package/backend/.env` and set:
- Your MySQL password
- A strong JWT_SECRET (see below)

### Step 2: Generate JWT Secret

Open Command Prompt and run:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and paste it as `JWT_SECRET` in `deploy_package/backend/.env`

### Step 3: Start Servers

Double-click this file:
```
START_BOTH_SERVERS.bat
```

This will open 2 windows:
- Backend (port 5000)
- Frontend (port 3000)

---

## ✅ Verify It Works

1. **Check Backend**: Open http://localhost:5000/api/health
   - Should show: `{"success": true, "message": "Server is running"}`

2. **Check Frontend**: Open http://localhost:3000
   - Click "Search" button
   - No more network errors!

---

## 📁 File Structure

```
sera.com/
├── QUICK_SETUP.bat              ← Run this first
├── START_BOTH_SERVERS.bat       ← Run this to start
├── START_BACKEND_SERVER.bat     ← Backend only
├── START_FRONTEND_SERVER.bat    ← Frontend only
├── FIX_NETWORK_ERRORS.md        ← Detailed troubleshooting
│
├── deploy_package/backend/
│   ├── .env.example             ← Template
│   ├── .env                     ← YOU NEED TO CREATE THIS
│   ├── server.js
│   └── ...
│
└── client/
    ├── .env.local               ← Auto-created
    └── ...
```

---

## 🔧 Troubleshooting

### "JWT_SECRET is not configured"
Edit `deploy_package/backend/.env` and add a strong JWT_SECRET (32+ characters)

### "Database connection failed"
1. Start MySQL
2. Create database: `CREATE DATABASE sera_inventory;`
3. Check credentials in `.env`

### "Port 5000 already in use"
Kill the process or change PORT in `.env`

### Still getting network errors?
1. Make sure backend shows: `🚀 Server running on port 5000`
2. Test: http://localhost:5000/api/health
3. Check browser console for exact error

---

## 📚 More Help

- `FIX_NETWORK_ERRORS.md` - Detailed fix guide
- `SECURITY_QUICK_REFERENCE.md` - Security setup
- `CPANEL_DEPLOYMENT_GUIDE.md` - Production deployment

---

## 🎉 After Everything Works

1. Run database migration:
   ```bash
   node run_public_shop_migration.js
   ```

2. Create a test shop with location data

3. Test the search feature!

---

**Need help?** Check the error messages in the terminal windows and refer to `FIX_NETWORK_ERRORS.md`
