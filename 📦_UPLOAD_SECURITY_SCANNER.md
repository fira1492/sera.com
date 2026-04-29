# 📦 Files to Upload for Security Scanner

## Backend Files (Upload to cPanel)

### 1. New Files (Must Upload):

```
deploy_package/backend/
├── controllers/
│   └── securityController.js          ⭐ NEW - Security scanning logic
├── routes/
│   └── securityRoutes.js              ⭐ NEW - Security API routes
└── server.js                          ✏️ MODIFIED - Added security routes
```

### 2. Upload Instructions:

#### Option A: Via cPanel File Manager

1. **Upload securityController.js**
   - Navigate to: `public_html/backend/controllers/`
   - Upload: `deploy_package/backend/controllers/securityController.js`

2. **Upload securityRoutes.js**
   - Navigate to: `public_html/backend/routes/`
   - Upload: `deploy_package/backend/routes/securityRoutes.js`

3. **Replace server.js**
   - Navigate to: `public_html/backend/`
   - Replace: `server.js` with `deploy_package/backend/server.js`

#### Option B: Via FTP/SFTP

```bash
# Upload new controller
/public_html/backend/controllers/securityController.js

# Upload new routes
/public_html/backend/routes/securityRoutes.js

# Replace server.js
/public_html/backend/server.js
```

---

## Frontend Files (Must Rebuild)

### Files Changed:

```
client/
├── app/
│   └── admin/
│       ├── layout.js                  ✏️ MODIFIED - Added Security menu
│       └── security/
│           └── page.js                ⭐ NEW - Security dashboard UI
```

### Build & Upload Frontend:

```bash
# Step 1: Build frontend
cd client
npm run build

# Step 2: Upload the 'out' folder
# Upload entire 'client/out' folder to:
# /public_html/ (or wherever your frontend is hosted)
```

---

## Quick Upload Checklist

### Backend (3 files):
- [ ] `controllers/securityController.js` → Upload to `/backend/controllers/`
- [ ] `routes/securityRoutes.js` → Upload to `/backend/routes/`
- [ ] `server.js` → Replace in `/backend/`

### Frontend (Rebuild required):
- [ ] Run `npm run build` in client folder
- [ ] Upload entire `client/out/` folder to your frontend location

### Restart Backend:
- [ ] Restart Node.js app in cPanel
- [ ] Or run: `pm2 restart all` (if using PM2)

---

## Verification Steps

### 1. Test Backend API:

```bash
# Test security score endpoint
curl -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  https://yourdomain.com/api/admin/security/score

# Expected response:
{
  "success": true,
  "score": 85,
  "grade": "B",
  "totalIssues": 5
}
```

### 2. Test Frontend:

1. Login as Admin
2. Go to Admin Dashboard
3. Click "Security" in sidebar (red shield icon)
4. Click "Run Scan" button
5. Should see security report

---

## File Sizes (for reference):

- `securityController.js` → ~15 KB
- `securityRoutes.js` → ~1 KB
- `server.js` → ~10 KB (modified)
- `client/app/admin/layout.js` → ~15 KB (modified)
- `client/app/admin/security/page.js` → ~10 KB

---

## Troubleshooting

### If Backend Fails:

1. **Check server.js syntax**:
   ```bash
   node -c server.js
   ```

2. **Check if routes file exists**:
   ```bash
   ls -la routes/securityRoutes.js
   ```

3. **Check Node.js logs**:
   - cPanel: Check error logs in Node.js app section
   - PM2: `pm2 logs`

### If Frontend Doesn't Show:

1. **Rebuild frontend**:
   ```bash
   cd client
   rm -rf .next out
   npm run build
   ```

2. **Clear browser cache**: Ctrl + Shift + R

3. **Check console**: F12 → Console for errors

---

## Alternative: Use Deployment Script

If you have SSH access, you can use this script:

```bash
#!/bin/bash

# Upload backend files
scp deploy_package/backend/controllers/securityController.js user@server:/path/to/backend/controllers/
scp deploy_package/backend/routes/securityRoutes.js user@server:/path/to/backend/routes/
scp deploy_package/backend/server.js user@server:/path/to/backend/

# Restart backend
ssh user@server "cd /path/to/backend && pm2 restart all"

# Build and upload frontend
cd client
npm run build
scp -r out/* user@server:/path/to/frontend/

echo "✅ Security scanner deployed!"
```

---

## What Happens After Upload?

1. **Backend**: New `/api/admin/security/scan` and `/api/admin/security/score` endpoints available
2. **Frontend**: New "Security" menu item appears in Admin sidebar
3. **Access**: Only Admin users can access security scanner
4. **Features**: Live scanning, security score, vulnerability reports

---

## Need Help?

If you encounter issues:

1. Check backend logs for errors
2. Verify file permissions (should be 644)
3. Ensure Node.js app restarted
4. Clear browser cache
5. Check if admin authentication works

---

**Status**: Ready to deploy  
**Estimated Time**: 5-10 minutes  
**Difficulty**: Easy (just file upload + rebuild)

Good luck! 🚀
