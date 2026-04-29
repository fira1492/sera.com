# ✅ Server.js Updated!

## What Was Changed

I've automatically added the analytics routes to your `server.js` file.

### Changes Made:

1. **Added import** (line ~22):
```javascript
const analyticsRoutes = require('./routes/analyticsRoutes');
```

2. **Registered route** (line ~120):
```javascript
app.use('/api/analytics', analyticsRoutes);
```

---

## Files Ready to Upload

Now you just need to upload these 3 files:

### Backend Files:
1. **server.js** (UPDATED)
   - From: `deploy_package/backend/server.js`
   - Upload to: `/public_html/backend/`
   - Action: Replace existing file

2. **analyticsController.js** (NEW)
   - From: `deploy_package/backend/controllers/analyticsController.js`
   - Upload to: `/public_html/backend/controllers/`

3. **analyticsRoutes.js** (NEW)
   - From: `deploy_package/backend/routes/analyticsRoutes.js`
   - Upload to: `/public_html/backend/routes/`

---

## Upload Steps

### Via cPanel File Manager:

1. **Upload server.js**:
   - Navigate to: `/public_html/backend/`
   - Upload `deploy_package/backend/server.js`
   - Overwrite existing file

2. **Upload analyticsController.js**:
   - Navigate to: `/public_html/backend/controllers/`
   - Upload `deploy_package/backend/controllers/analyticsController.js`

3. **Upload analyticsRoutes.js**:
   - Navigate to: `/public_html/backend/routes/`
   - Upload `deploy_package/backend/routes/analyticsRoutes.js`

4. **Restart Backend**:
   - Go to cPanel → Setup Node.js App
   - Click "Restart"

---

## Then Build Frontend

```bash
cd client
npm run build
```

Upload `client/out/` folder to your frontend location.

---

## That's It!

After uploading these 3 files and restarting:
- ✅ Analytics API will be available at `/api/analytics`
- ✅ Tracking will work automatically
- ✅ Admin dashboard will show visitor data

---

**Files to Upload**: 3 backend files  
**Time**: 5 minutes  
**Status**: Ready! 🚀
