# 🐛 Debug: Shop Settings Not Saving

The columns exist in the database but data is still NULL. Let's debug step by step.

## Step 1: Check Browser Console

1. Open your site: https://sera-inventory.com/dashboard
2. Press F12 to open Developer Tools
3. Go to "Console" tab
4. Go to Shop Settings page
5. Fill in the form
6. Click "Save Settings"
7. Look for errors in console

### What to look for:
- ❌ Red error messages
- 🔴 Failed network requests
- ⚠️ 401 Unauthorized (not logged in)
- ⚠️ 403 Forbidden (no permission)
- ⚠️ 500 Server Error (backend crash)

## Step 2: Check Network Request

1. In Developer Tools, go to "Network" tab
2. Fill in the form and click "Save Settings"
3. Look for a request to: `update-location`
4. Click on it to see details

### Check Request:
- **URL**: Should be `https://sera-inventory.com/api/shop/update-location`
- **Method**: Should be `PUT`
- **Status**: Should be `200 OK`
- **Request Payload**: Should contain your form data

### Check Response:
- Should show: `{"success": true, "message": "Shop location updated successfully"}`

## Step 3: Check Backend Logs

1. Go to cPanel
2. Setup Node.js App
3. Click "Show Logs" or "Open Logs"
4. Look for errors when you save the form

### Common errors:
```
Error: Unknown column 'address' in 'field list'
→ Column doesn't exist (but you said it does, so this shouldn't happen)

Error: Cannot read property 'shop_id' of undefined
→ User not authenticated properly

Error: ER_ACCESS_DENIED_ERROR
→ Database permission issue
```

## Step 4: Test API Directly

Open this URL in your browser (while logged in):
```
https://sera-inventory.com/api/shop/details
```

You should see JSON with your shop data. Check if the new fields are there:
```json
{
  "success": true,
  "shop": {
    "id": 1,
    "name": "Your Shop",
    "address": null,
    "city": null,
    "phone": null,
    ...
  }
}
```

## Step 5: Manual Database Test

Run this SQL in phpMyAdmin to manually set values:

```sql
UPDATE shops 
SET 
  address = 'Test Address',
  city = 'Bishoftu',
  phone = '+251912345678',
  latitude = 8.7530,
  longitude = 38.9830,
  is_public = 1,
  opening_hours = 'Mon-Fri: 8AM-8PM'
WHERE id = YOUR_SHOP_ID;
```

Then refresh the Shop Settings page. If you see the data, the problem is with saving, not loading.

## Step 6: Check Authentication

The endpoint requires authentication. Make sure:
1. You're logged in
2. Your session hasn't expired
3. You have "Shop Owner" role

Test by opening browser console and running:
```javascript
fetch('https://sera-inventory.com/api/shop/details', {
  credentials: 'include'
})
.then(r => r.json())
.then(d => console.log(d));
```

If you get an error, you're not authenticated.

## Step 7: Check Request Format

The frontend sends this data:
```javascript
{
  address: "...",
  city: "...",
  phone: "...",
  latitude: "...",
  longitude: "...",
  is_public: true/false,
  opening_hours: "..."
}
```

The backend expects exactly this format. Check if the request payload matches.

## Common Issues & Fixes

### Issue 1: Request not reaching backend
**Symptoms**: No network request in browser, or 404 error
**Fix**: 
- Check if backend is running (cPanel → Setup Node.js App → Status)
- Check .htaccess file exists with API routing rules

### Issue 2: 401 Unauthorized
**Symptoms**: Response says "Unauthorized" or "No token provided"
**Fix**:
- Log out and log back in
- Clear cookies
- Check if JWT_SECRET is set in backend .env

### Issue 3: 403 Forbidden
**Symptoms**: Response says "Access denied" or "Insufficient permissions"
**Fix**:
- Make sure you're logged in as Shop Owner (not Cashier or other role)
- Check your role in database: `SELECT role_id FROM users WHERE id = YOUR_USER_ID`

### Issue 4: 500 Server Error
**Symptoms**: Response says "Server error"
**Fix**:
- Check backend logs in cPanel
- Look for the specific error message
- Common causes:
  - Database connection failed
  - Column doesn't exist (but you said it does)
  - SQL syntax error

### Issue 5: Success message but data not saved
**Symptoms**: You see "Settings saved successfully!" but data is still NULL
**Fix**:
- This is the current issue!
- Backend might be returning success without actually saving
- Check backend logs for silent errors
- Verify the SQL UPDATE query is executing

## Next Steps

Based on what you find:

1. **If you see errors in console** → Share the error message
2. **If network request fails** → Check backend status
3. **If request succeeds but data not saved** → Check backend logs
4. **If backend logs show errors** → Share the error

## Quick Test Script

Run this in browser console (while on the site):

```javascript
// Test the API endpoint
fetch('https://sera-inventory.com/api/shop/update-location', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json'
  },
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
  console.log('Response:', d);
  if (d.success) {
    console.log('✅ API call succeeded!');
    console.log('Now check database to see if data was saved');
  } else {
    console.log('❌ API call failed:', d.message);
  }
})
.catch(e => console.error('❌ Error:', e));
```

After running this, check the database again to see if the data was saved.

---

## What I Need From You

To help debug further, please share:

1. **Browser console errors** (if any)
2. **Network request details** (status code, response)
3. **Backend logs** (from cPanel)
4. **Result of the test script** (from browser console)

This will help me identify exactly where the problem is!
