# 📤 These 2 Backend Files to Upload

## File 1: analyticsController.js (Controller)

**Location on your computer:**
```
deploy_package/backend/controllers/analyticsController.js
```

**Upload to cPanel:**
```
/public_html/backend/controllers/analyticsController.js
```

**What it does:**
- Tracks visitors when they visit your website
- Detects device type (Mobile/Desktop/Tablet)
- Detects browser (Chrome, Safari, Firefox, Edge)
- Detects operating system (Windows, Mac, Linux, Android, iOS)
- Filters out bots (Google, Bing crawlers)
- Provides analytics statistics for admin dashboard
- Tracks live visitors (last 5 minutes)

**Size:** ~4 KB

---

## File 2: analyticsRoutes.js (Routes)

**Location on your computer:**
```
deploy_package/backend/routes/analyticsRoutes.js
```

**Upload to cPanel:**
```
/public_html/backend/routes/analyticsRoutes.js
```

**What it does:**
- Defines API endpoints for analytics
- `/api/analytics/track` - Public endpoint (no login required) for tracking visitors
- `/api/analytics/stats` - Admin endpoint (requires login) for getting statistics
- `/api/analytics/live` - Admin endpoint (requires login) for live visitor count

**Size:** ~0.5 KB

---

## 📋 How to Upload in cPanel

### Step 1: Open File Manager
1. Login to cPanel
2. Click "File Manager"

### Step 2: Upload Controller
1. Navigate to `/public_html/backend/controllers/`
2. Click "Upload" button
3. Select `analyticsController.js` from your computer
4. Wait for upload to complete

### Step 3: Upload Routes
1. Navigate to `/public_html/backend/routes/`
2. Click "Upload" button
3. Select `analyticsRoutes.js` from your computer
4. Wait for upload to complete

---

## ✅ Visual Guide

```
Your Computer                          cPanel Server
─────────────                          ─────────────

deploy_package/
└── backend/
    ├── controllers/
    │   └── analyticsController.js  →  /public_html/backend/controllers/analyticsController.js
    │
    └── routes/
        └── analyticsRoutes.js      →  /public_html/backend/routes/analyticsRoutes.js
```

---

## 🎯 Quick Checklist

- [ ] Find `analyticsController.js` in `deploy_package/backend/controllers/`
- [ ] Upload to `/public_html/backend/controllers/`
- [ ] Find `analyticsRoutes.js` in `deploy_package/backend/routes/`
- [ ] Upload to `/public_html/backend/routes/`
- [ ] Verify both files are uploaded (check file manager)

---

## 🔍 How to Verify Upload

After uploading, check in cPanel File Manager:

**Check Controller:**
```
/public_html/backend/controllers/analyticsController.js
```
Should be ~4 KB, modified date = today

**Check Routes:**
```
/public_html/backend/routes/analyticsRoutes.js
```
Should be ~0.5 KB, modified date = today

---

## ⚠️ Important Notes

1. **Don't rename the files** - They must be named exactly:
   - `analyticsController.js`
   - `analyticsRoutes.js`

2. **Upload to correct folders**:
   - Controller goes in `controllers/` folder
   - Routes goes in `routes/` folder

3. **After uploading both files**:
   - Also upload `server.js` (already updated with analytics routes)
   - Restart backend in cPanel

---

## 🚀 What Happens After Upload

Once you upload these 2 files + server.js and restart:

1. Backend will have 3 new API endpoints:
   - `POST /api/analytics/track` - Track visitors
   - `GET /api/analytics/stats` - Get statistics
   - `GET /api/analytics/live` - Get live visitors

2. Your website will automatically track:
   - Every page view
   - Device type
   - Browser
   - Operating system
   - Session tracking

3. Admin dashboard will show:
   - Total visitors
   - Page views
   - Live visitor count
   - Device breakdown
   - Browser stats
   - Top pages

---

**That's it!** Just these 2 files (plus server.js) and you're done! 🎉
