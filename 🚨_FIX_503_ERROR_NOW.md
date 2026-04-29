# 🚨 FIX 503 ERROR - Backend Crashed

## Problem
Backend server crashed after uploading security scanner files.

## Cause
The `securityRoutes.js` file is missing or `server.js` can't find it.

## IMMEDIATE FIX

### Option 1: Remove Security Routes (Quick Fix)

Edit `deploy_package/backend/server.js` and comment out the security routes:

```javascript
// COMMENT OUT THESE LINES:
// const securityRoutes = require('./routes/securityRoutes');
// app.use('/api/admin/security', securityRoutes);
```

Then restart your backend.

### Option 2: Check if File Exists

1. Go to cPanel File Manager
2. Navigate to: `/public_html/backend/routes/`
3. Check if `securityRoutes.js` exists
4. If missing, upload it from: `deploy_package/backend/routes/securityRoutes.js`

### Option 3: Check Backend Logs

In cPanel:
1. Go to Node.js App section
2. Click "View Logs"
3. Look for the exact error message

Common errors:
- `Cannot find module './routes/securityRoutes'` → File not uploaded
- `SyntaxError` → File corrupted during upload
- `MODULE_NOT_FOUND` → Wrong file path

## STEP-BY-STEP RECOVERY

### Step 1: Restore Working server.js

Replace your current `server.js` with this version (without security routes):

```javascript
// Remove this line:
const securityRoutes = require('./routes/securityRoutes');

// Remove this line:
app.use('/api/admin/security', securityRoutes);
```

### Step 2: Restart Backend

In cPanel:
- Node.js App → Click "Restart"

Or via SSH:
```bash
pm2 restart all
```

### Step 3: Test if Backend is Back

```bash
curl https://sera-inventory.com/api/health
```

Should return:
```json
{"success":true,"message":"Server is running"}
```

### Step 4: Re-upload Security Files (Carefully)

1. Upload `securityRoutes.js` to `/backend/routes/`
2. Upload `securityController.js` to `/backend/controllers/`
3. Update `server.js` to include security routes
4. Restart backend

## SAFE server.js Version

Here's a safe version that won't crash if security routes are missing:

```javascript
// Try to load security routes, but don't crash if missing
let securityRoutes;
try {
    securityRoutes = require('./routes/securityRoutes');
} catch (error) {
    console.warn('Security routes not available:', error.message);
}

// Only use if loaded successfully
if (securityRoutes) {
    app.use('/api/admin/security', securityRoutes);
}
```

## Quick Test Commands

### Test Backend Health:
```bash
curl https://sera-inventory.com/api/health
```

### Test Login Endpoint:
```bash
curl -X POST https://sera-inventory.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test"}'
```

## If Still Not Working

### Nuclear Option: Restore from Backup

1. Download your last working `server.js` from backup
2. Upload it to `/backend/`
3. Restart backend
4. Don't add security scanner yet

### Check Node.js Version

In cPanel, ensure Node.js version is 18.x or higher.

## Prevention

Before uploading files in future:

1. Test locally first
2. Keep backup of working files
3. Upload one file at a time
4. Test after each upload
5. Check logs immediately

## Contact Support

If nothing works:
1. Check cPanel error logs
2. Contact hosting support
3. Ask them to check Node.js app logs
4. They can see the exact error

---

**Priority**: 🔴 CRITICAL - Fix immediately  
**Time**: 5 minutes  
**Difficulty**: Easy
