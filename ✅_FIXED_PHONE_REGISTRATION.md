# ✅ Fixed: Phone Number Not Saved During Registration

## Problem

When users register and enter their phone number, it was being saved to the `users` table but NOT to the `shops` table. This meant:
- Phone number appeared in user profile
- Phone number did NOT appear in shop settings
- Phone number was NOT available for public search

## Root Cause

In `deploy_package/backend/controllers/authController.js`, the registration function was creating the shop without including the phone number:

```javascript
// OLD CODE (WRONG)
await pool.query(
    'INSERT INTO shops (name, owner_id, subscription_status, subscription_expiry, business_type) VALUES (?, ?, ?, ?, ?)',
    [shopName, userId, 'trial', formattedExpiryDate, bType]
);
```

## Solution Applied

Updated the shop creation query to include the phone number:

```javascript
// NEW CODE (FIXED)
await pool.query(
    'INSERT INTO shops (name, owner_id, subscription_status, subscription_expiry, business_type, phone) VALUES (?, ?, ?, ?, ?, ?)',
    [shopName, userId, 'trial', formattedExpiryDate, bType, phone || null]
);
```

## What This Fixes

✅ Phone number from registration is now saved to the shop  
✅ Phone number appears in Shop Settings page  
✅ Phone number is available for public search  
✅ New users don't need to re-enter their phone number  

## Testing

### For New Registrations (After Fix)

1. Go to https://sera-inventory.com/register
2. Fill in the form including phone number
3. Complete registration
4. Login
5. Go to Dashboard → Shop Settings
6. Phone number should already be filled in!

### For Existing Users (Before Fix)

Existing users who registered before this fix will need to:
1. Go to Dashboard → Shop Settings
2. Enter their phone number manually
3. Click Save Settings

The phone number will then be saved to their shop.

## Files Changed

- `deploy_package/backend/controllers/authController.js` - Added phone to shop creation

## Deployment

To deploy this fix to production:

```bash
# Option 1: Deploy full backend
BUILD_AND_PACKAGE.bat

# Option 2: Just update the authController.js file
# Upload deploy_package/backend/controllers/authController.js to cPanel
# Then restart Node.js app in cPanel
```

## Verification

After deployment, verify the fix works:

1. **Test new registration**:
   - Register a new test account with phone number
   - Login and check Shop Settings
   - Phone should be pre-filled

2. **Check database**:
   ```sql
   SELECT s.id, s.name, s.phone, u.phone as user_phone
   FROM shops s
   JOIN users u ON s.owner_id = u.id
   WHERE s.created_at > NOW() - INTERVAL 1 DAY;
   ```
   
   Both `s.phone` and `u.phone` should have the same value for new shops.

## Related Features

This fix also benefits:
- **Public Search** - Shops will have contact phone numbers
- **Shop Discovery** - Customers can see how to contact shops
- **User Experience** - No need to re-enter phone number

## Notes

- Phone number is optional (can be NULL)
- Existing shops without phone numbers are not affected
- Users can always update their phone number in Shop Settings
- Phone number is stored in BOTH users and shops tables:
  - `users.phone` - User's personal phone
  - `shops.phone` - Shop's contact phone
  - Usually the same, but can be different if user updates shop settings

---

## Summary

The phone number from registration is now properly saved to the shop table. New users will see their phone number pre-filled in Shop Settings, and it will be available for public search features.
