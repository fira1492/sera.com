# Fix API URL Configuration

## Problem
Frontend is trying to connect to wrong backend URL (localhost:1000 instead of sera-inventory.com/api)

## Solution Applied

### Files Updated:

1. **client/.env.local**
   ```env
   NEXT_PUBLIC_API_URL=https://sera-inventory.com/api
   ```

2. **client/next.config.js**
   ```javascript
   env: {
       NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'https://sera-inventory.com/api',
   }
   ```

## How to Apply the Fix

### Option 1: Restart Frontend (Recommended)
```bash
# Double-click this file:
RESTART_FRONTEND.bat
```

This will:
1. Stop any running frontend
2. Clear Next.js cache
3. Verify .env.local configuration
4. Restart with correct API URL

### Option 2: Manual Restart
```bash
cd client

# Stop current server (Ctrl+C in terminal)

# Delete cache
rmdir /s /q .next

# Start again
npm run dev
```

### Option 3: Hard Reset
```bash
cd client

# Delete everything
rmdir /s /q .next
rmdir /s /q node_modules

# Reinstall
npm install

# Start
npm run dev
```

## Verify the Fix

1. **Check .env.local file:**
   ```
   client/.env.local should contain:
   NEXT_PUBLIC_API_URL=https://sera-inventory.com/api
   ```

2. **Check browser console:**
   - Open DevTools (F12)
   - Go to Network tab
   - Try to login or search
   - API calls should go to: `https://sera-inventory.com/api/...`

3. **Test API directly:**
   ```
   https://sera-inventory.com/api/health
   ```
   Should return: `{"success": true, "message": "Server is running"}`

## Common Issues

### Still seeing localhost:1000?
**Solution**: Clear browser cache
- Chrome: Ctrl+Shift+Delete → Clear cached images and files
- Or use Incognito mode

### CORS errors?
**Solution**: Backend needs to allow your local frontend
Check backend CORS configuration allows `http://localhost:3000`

### Network errors?
**Solution**: 
1. Verify backend is running: `https://sera-inventory.com/api/health`
2. Check if HTTPS certificate is valid
3. Check firewall/network settings

## For Production Build

When building for production, the API URL is baked into the build:

```bash
# Set production URL before building
set NEXT_PUBLIC_API_URL=https://sera-inventory.com/api

# Build
npm run build
```

Or it will use the default from next.config.js

## Configuration Summary

### Development (Local Frontend → Production Backend):
```env
# client/.env.local
NEXT_PUBLIC_API_URL=https://sera-inventory.com/api
```

### Development (Local Frontend → Local Backend):
```env
# client/.env.local
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Production (Both on Server):
```env
# Built into the app or set via environment
NEXT_PUBLIC_API_URL=https://sera-inventory.com/api
```

## Quick Test

After restarting, open browser console and run:
```javascript
console.log(process.env.NEXT_PUBLIC_API_URL)
```

Should show: `https://sera-inventory.com/api`

---

**Run `RESTART_FRONTEND.bat` to apply the fix!**
