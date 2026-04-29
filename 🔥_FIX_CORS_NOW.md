# 🔥 Fix CORS Error - URGENT

## The Real Problem

You found it! The issue is CORS (Cross-Origin Resource Sharing) blocking.

```
Frontend: https://www.sera-inventory.com (with www)
Backend:  https://sera-inventory.com/api (without www)
```

These are considered DIFFERENT origins by browsers, so requests are blocked!

---

## The Fix

### Step 1: Update Backend CORS (2 min)

The backend `server.js` has been updated to allow both:
- `https://sera-inventory.com` (without www)
- `https://www.sera-inventory.com` (with www)

**File updated:** `deploy_package/backend/server.js`

**New CORS config:**
```javascript
app.use(cors({
    origin: [
        'https://sera-inventory.com',
        'https://www.sera-inventory.com',
        'http://localhost:3000',
        'http://localhost:3001'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### Step 2: Upload Fixed server.js (2 min)

1. cPanel → File Manager
2. Navigate to: `backend/`
3. Upload: `deploy_package/backend/server.js`
4. Overwrite existing file

### Step 3: Restart Backend (1 min)

1. cPanel → Setup Node.js App
2. Click "Stop App"
3. Wait 5 seconds
4. Click "Start App"
5. Wait 10 seconds

### Step 4: Test (1 min)

1. Clear browser cache (Ctrl+Shift+Delete)
2. Go to: https://www.sera-inventory.com/search
3. Open Console (F12)
4. Should see NO CORS errors ✅

---

## Best Practice: Pick ONE Domain

You should redirect one to the other:

**Option A: Use non-www (Recommended)**
- Main: `https://sera-inventory.com`
- Redirect: `https://www.sera-inventory.com` → `https://sera-inventory.com`

**Option B: Use www**
- Main: `https://www.sera-inventory.com`
- Redirect: `https://sera-inventory.com` → `https://www.sera-inventory.com`

### How to Set Up Redirect in cPanel

1. cPanel → Domains → Redirects
2. Type: Permanent (301)
3. From: `www.sera-inventory.com`
4. To: `https://sera-inventory.com`
5. Click "Add"

OR add to `.htaccess`:

```apache
# Redirect www to non-www
RewriteEngine On
RewriteCond %{HTTP_HOST} ^www\.sera-inventory\.com$ [NC]
RewriteRule ^(.*)$ https://sera-inventory.com/$1 [R=301,L]
```

---

## Complete Fix Checklist

- [ ] Upload fixed `server.js` to `~/backend/`
- [ ] Restart backend in cPanel
- [ ] Clear browser cache
- [ ] Test search page (no CORS errors)
- [ ] Set up domain redirect (optional but recommended)

---

## Files to Upload

| File | From | To |
|------|------|-----|
| server.js | deploy_package/backend/ | ~/backend/ |
| productController.js | deploy_package/backend/controllers/ | ~/backend/controllers/ |
| publicController.js | deploy_package/backend/controllers/ | ~/backend/controllers/ |

---

## After Fix

Once CORS is fixed:
- ✅ API requests work from both www and non-www
- ✅ No more ERR_NETWORK errors
- ✅ Categories load
- ✅ Cities load
- ✅ Search works
- ✅ Everything works!

---

## Summary

The CORS error was blocking API requests because:
- Frontend uses: `https://www.sera-inventory.com` (with www)
- Backend API: `https://sera-inventory.com/api` (without www)
- Browser blocks cross-origin requests

Fix by:
1. Update backend CORS to allow both domains
2. Upload fixed server.js
3. Restart backend
4. Test!

**Time:** 5 minutes  
**Difficulty:** Easy  
**Risk:** None

---

## Next Steps

1. **Upload server.js** to `~/backend/`
2. **Restart backend** in cPanel
3. **Test** search page
4. **Set up redirect** (optional) to use one domain consistently
