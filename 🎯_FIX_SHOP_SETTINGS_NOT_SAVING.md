# 🎯 Fix: Shop Settings Not Saving (Columns Exist)

## Current Situation

✅ Database columns exist (address, city, phone, latitude, longitude, is_public, opening_hours)  
❌ Data is not being saved (all values are NULL)  
✅ Form shows success message when saving  

This means the issue is NOT with the database schema, but with the save process itself.

---

## Possible Causes

1. **Backend not receiving the request** - Request blocked or not reaching server
2. **Authentication issue** - User not properly authenticated
3. **Wrong shop_id** - Trying to update wrong shop or no shop associated
4. **Silent error** - Backend returning success but query failing
5. **Data format issue** - Frontend sending wrong data format

---

## Step-by-Step Fix

### Step 1: Check Backend Logs

1. Go to cPanel
2. Setup Node.js App
3. Click "Show Logs" or "Open Logs"
4. Look for errors when you save the form

**What to look for:**
```
Update shop location error: ...
```

If you see this, the error message will tell us what's wrong.

### Step 2: Test Backend Directly

Run the test script to verify the database UPDATE works:

```bash
cd ~/backend
node test_shop_update.js
```

This will:
- Connect to database
- Run the exact same UPDATE query as the backend
- Verify data was saved
- Show you exactly what's happening

**If test succeeds**: Database is fine, issue is with the API endpoint  
**If test fails**: Database permission or connection issue

### Step 3: Check Browser Console

1. Open https://sera-inventory.com/dashboard
2. Press F12 (Developer Tools)
3. Go to "Console" tab
4. Go to Shop Settings
5. Fill form and click Save
6. Look for errors

**Common errors:**
- `401 Unauthorized` - Not logged in properly
- `403 Forbidden` - Wrong role (need Shop Owner)
- `500 Server Error` - Backend crashed
- `Network Error` - Backend not running

### Step 4: Check Network Request

1. In Developer Tools, go to "Network" tab
2. Fill form and click Save
3. Find the `update-location` request
4. Click on it

**Check these:**
- **Status**: Should be `200 OK`
- **Request URL**: `https://sera-inventory.com/api/shop/update-location`
- **Request Method**: `PUT`
- **Request Payload**: Should contain your form data
- **Response**: Should be `{"success": true, "message": "..."}`

### Step 5: Verify Authentication

The endpoint requires you to be logged in as Shop Owner. Check:

1. Open browser console
2. Run this:

```javascript
fetch('https://sera-inventory.com/api/shop/details', {
  credentials: 'include'
})
.then(r => r.json())
.then(d => console.log('Shop details:', d))
.catch(e => console.error('Error:', e));
```

**If you get shop details**: Authentication works  
**If you get error**: Authentication issue - log out and log back in

### Step 6: Test API Manually

Run this in browser console to test the API directly:

```javascript
fetch('https://sera-inventory.com/api/shop/update-location', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    address: 'Test Address 123',
    city: 'Bishoftu',
    phone: '+251912345678',
    latitude: '8.7530',
    longitude: '38.9830',
    is_public: true,
    opening_hours: 'Mon-Fri: 8AM-8PM'
  })
})
.then(r => r.json())
.then(d => {
  console.log('API Response:', d);
  if (d.success) {
    console.log('✅ API call succeeded! Check database now.');
  } else {
    console.log('❌ API call failed:', d.message);
  }
})
.catch(e => console.error('❌ Network error:', e));
```

After running this, check the database in phpMyAdmin to see if data was saved.

---

## Common Issues & Solutions

### Issue 1: Backend Not Running

**Symptoms**: Network errors, 502 Bad Gateway, can't reach API

**Fix**:
1. Go to cPanel → Setup Node.js App
2. Check if app is running
3. If not, click "Start" or "Restart"
4. Wait 10 seconds and try again

### Issue 2: Wrong shop_id

**Symptoms**: Success message but no data saved

**Fix**:
1. Check which shop you're logged into
2. Run this SQL in phpMyAdmin:

```sql
-- Find your user and shop
SELECT u.id as user_id, u.name, u.shop_id, s.name as shop_name
FROM users u
LEFT JOIN shops s ON u.shop_id = s.id
WHERE u.email = 'YOUR_EMAIL@example.com';
```

3. Make sure `shop_id` is not NULL
4. Check if that shop exists in the shops table

### Issue 3: Authentication Expired

**Symptoms**: 401 Unauthorized errors

**Fix**:
1. Log out completely
2. Clear browser cookies
3. Log back in
4. Try again

### Issue 4: Role Permission Issue

**Symptoms**: 403 Forbidden errors

**Fix**:
1. Check your role in database:

```sql
SELECT u.name, u.email, r.name as role
FROM users u
JOIN roles r ON u.role_id = r.id
WHERE u.email = 'YOUR_EMAIL@example.com';
```

2. Role should be "Shop Owner" or "Admin"
3. If it's "Cashier" or other role, you can't update shop settings

### Issue 5: Database Connection Issue

**Symptoms**: 500 errors, backend logs show connection errors

**Fix**:
1. Check `.env` file in backend folder
2. Verify database credentials:
   - DB_HOST
   - DB_USER
   - DB_PASSWORD
   - DB_NAME
3. Test connection with test script

---

## What to Share for Help

If none of the above works, share these with me:

1. **Backend logs** (from cPanel)
2. **Browser console errors** (screenshot or copy text)
3. **Network request details** (from Developer Tools → Network tab)
4. **Result of test script** (`node test_shop_update.js`)
5. **Your user role** (from database query above)

---

## Quick Checklist

- [ ] Backend is running in cPanel
- [ ] Columns exist in database (you confirmed this ✅)
- [ ] Logged in as Shop Owner
- [ ] No errors in browser console
- [ ] Network request shows 200 OK
- [ ] Test script runs successfully
- [ ] Still not saving? → Share logs with me

---

## Most Likely Cause

Based on the symptoms (success message but no data saved), the most likely causes are:

1. **Wrong shop_id** - User's shop_id is NULL or points to wrong shop
2. **Silent database error** - UPDATE query failing but not throwing error
3. **Transaction rollback** - Data saved but then rolled back

Run the test script (`test_shop_update.js`) to rule out database issues, then check the backend logs for the actual error.
