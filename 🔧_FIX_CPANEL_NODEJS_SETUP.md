# 🔧 Fix cPanel Node.js App Setup

## The Error

```
Error: [Errno 2] No such file or directory: '/home/serainve/public_html/api/.htaccess'
```

**What this means:**
- cPanel Node.js app is configured to look in `/public_html/api/`
- But your backend is actually in `/public_html/backend/`
- The paths don't match!

## Solution: Reconfigure Node.js App

### Step 1: Delete Old Node.js App

1. **Login to cPanel**
2. **Go to:** "Setup Node.js App" or "Node.js Selector"
3. **Find your existing app**
4. **Click:** "Delete" or "Remove"
5. **Confirm deletion**

### Step 2: Create New Node.js App with Correct Path

1. **Click:** "Create Application"
2. **Fill in these settings:**

```
Node.js Version: 18.x (or latest available)
Application Mode: Production
Application Root: backend
Application URL: sera-inventory.com (or your domain)
Application Startup File: server.js
```

**IMPORTANT:** Application Root should be `backend` NOT `api`!

3. **Click:** "Create"

### Step 3: Set Environment Variables

After creating the app, you'll see environment variables section.

**Add these:**
```
NODE_ENV=production
JWT_SECRET=66ecf20243851980342a4108bce40453febb497f38d0460db1560a360a7ad3f0
```

Or manually edit the `.env` file in `public_html/backend/.env`

### Step 4: Install Dependencies

In the Node.js App interface:
1. **Click:** "Run NPM Install"
2. **Wait** for it to complete

Or via SSH:
```bash
cd ~/public_html/backend
npm install --production
```

### Step 5: Start the App

1. **Click:** "Start" button
2. **Wait** 10-15 seconds
3. **Check status** - should show "Running"

### Step 6: Verify

Test the endpoint:
```
https://sera-inventory.com/api/health
```

Should return JSON!

## Alternative: Manual Setup (If Node.js App Interface Doesn't Work)

### Option A: Use Passenger

Create `.htaccess` in `public_html/`:

```apache
# Passenger Configuration
PassengerEnabled on
PassengerAppRoot /home/serainve/public_html/backend
PassengerAppType node
PassengerStartupFile server.js
PassengerNodejs /usr/bin/node

# API Routes
RewriteEngine On
RewriteCond %{REQUEST_URI} ^/api
RewriteRule ^(.*)$ http://localhost:5000/$1 [P,L]
```

### Option B: Use PM2 (via SSH)

```bash
# Install PM2 globally
npm install -g pm2

# Navigate to backend
cd ~/public_html/backend

# Start app with PM2
pm2 start server.js --name sera-backend

# Save PM2 configuration
pm2 save

# Setup PM2 to start on reboot
pm2 startup
```

## Common Issues

### Issue 1: Wrong Application Root

**Symptom:** Can't find .htaccess or server.js

**Fix:** 
- Application Root should be: `backend`
- NOT: `api`, `public_html/backend`, or `/backend`

### Issue 2: Port Already in Use

**Symptom:** Error: EADDRINUSE

**Fix:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill it
kill -9 <PID>

# Or change port in .env
PORT=5001
```

### Issue 3: Environment Variables Not Loading

**Fix:** Create `.env` file in `public_html/backend/.env`:

```env
PORT=5000
NODE_ENV=production
JWT_SECRET=66ecf20243851980342a4108bce40453febb497f38d0460db1560a360a7ad3f0

DB_HOST=localhost
DB_USER=serainve_user
DB_PASSWORD=your_password
DB_NAME=serainve_sera
DB_PORT=3306

CLIENT_URL=https://sera-inventory.com
SERVER_URL=https://sera-inventory.com
```

### Issue 4: Module Not Found

**Fix:**
```bash
cd ~/public_html/backend
rm -rf node_modules package-lock.json
npm install --production
```

## Correct Directory Structure

Your server should have:

```
/home/serainve/public_html/
├── backend/                    ← Node.js app root
│   ├── server.js              ← Startup file
│   ├── .env                   ← Environment variables
│   ├── package.json
│   ├── node_modules/
│   ├── routes/
│   ├── controllers/
│   └── ...
├── .htaccess                  ← Apache config (optional)
└── (frontend files)
```

## Quick Fix Commands (SSH)

```bash
# Navigate to backend
cd ~/public_html/backend

# Create .env with JWT secret
cat > .env << 'EOF'
PORT=5000
NODE_ENV=production
JWT_SECRET=66ecf20243851980342a4108bce40453febb497f38d0460db1560a360a7ad3f0
DB_HOST=localhost
DB_USER=serainve_user
DB_PASSWORD=your_password
DB_NAME=serainve_sera
DB_PORT=3306
CLIENT_URL=https://sera-inventory.com
SERVER_URL=https://sera-inventory.com
EOF

# Install dependencies
npm install --production

# Test start
node server.js

# If it works, use PM2 or cPanel Node.js app
```

## Summary

The issue is that cPanel Node.js app is configured with wrong path:
- ❌ Looking for: `/public_html/api/`
- ✅ Should be: `/public_html/backend/`

**Fix:**
1. Delete old Node.js app
2. Create new one with Application Root: `backend`
3. Set JWT_SECRET in environment variables
4. Install dependencies
5. Start app
6. Test!

---

**After fixing the path, your backend will start correctly!**
