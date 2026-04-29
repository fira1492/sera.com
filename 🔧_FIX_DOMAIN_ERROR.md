# 🔧 Fix Domain/CORS Error

## Error Explained

```
Unsafe attempt to load URL http://www.sera-inventory.com/
from frame with URL chrome-error://chromewebdata/
```

This is a **browser security error** that happens when:
1. The browser tried to load your site
2. Got an error page first
3. Now blocking navigation for security

## Quick Fixes

### Fix 1: Use Correct URL

Always use HTTPS without www:
```
❌ http://www.sera-inventory.com
❌ http://sera-inventory.com
✅ https://sera-inventory.com
```

### Fix 2: Clear Browser Cache

1. Press `Ctrl + Shift + Delete`
2. Select "All time"
3. Check "Cached images and files"
4. Click "Clear data"

OR use Incognito mode: `Ctrl + Shift + N`

### Fix 3: Check cPanel Redirects

1. Login to cPanel
2. Go to "Domains"
3. Verify redirects:
   - `www.sera-inventory.com` → `sera-inventory.com`
   - HTTP → HTTPS

### Fix 4: Update .htaccess

Add these rules to force HTTPS and remove www:

```apache
# Force HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Remove www
RewriteCond %{HTTP_HOST} ^www\.(.*)$ [NC]
RewriteRule ^(.*)$ https://%1/$1 [R=301,L]
```

### Fix 5: Check SSL Certificate

1. Go to cPanel → SSL/TLS Status
2. Verify certificate is valid
3. Make sure it covers both:
   - `sera-inventory.com`
   - `www.sera-inventory.com`

## Test Your Site

Open these URLs and check redirects:

1. `http://sera-inventory.com` → Should redirect to `https://sera-inventory.com`
2. `http://www.sera-inventory.com` → Should redirect to `https://sera-inventory.com`
3. `https://www.sera-inventory.com` → Should redirect to `https://sera-inventory.com`
4. `https://sera-inventory.com` → Should load normally ✅

## If Still Not Working

### Check DNS
```bash
# On Windows
nslookup sera-inventory.com
nslookup www.sera-inventory.com
```

Both should point to the same IP address.

### Check SSL
Visit: https://www.ssllabs.com/ssltest/analyze.html?d=sera-inventory.com

### Check Headers
Open browser DevTools (F12) → Network tab → Check response headers

## Common Scenarios

### Scenario 1: Just deployed
- Wait 5-10 minutes for DNS propagation
- Clear browser cache
- Try incognito mode

### Scenario 2: Changed domain settings
- Wait up to 24 hours for DNS propagation
- Clear browser cache
- Try from different device/network

### Scenario 3: SSL certificate issue
- Renew SSL in cPanel
- Force HTTPS redirect
- Check certificate covers www subdomain

## Prevention

Always use in your code:
```javascript
// ✅ Correct
const API_URL = 'https://sera-inventory.com/api';

// ❌ Wrong
const API_URL = 'http://www.sera-inventory.com/api';
const API_URL = 'http://sera-inventory.com/api';
```

## Summary

1. **Use**: `https://sera-inventory.com` (no www, with HTTPS)
2. **Clear**: Browser cache
3. **Check**: cPanel redirects and SSL
4. **Update**: .htaccess for proper redirects
5. **Test**: All URL variations

The error is usually a browser cache issue or incorrect URL format. Using HTTPS without www is the standard approach.
