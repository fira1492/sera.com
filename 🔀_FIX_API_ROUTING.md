# 🔀 Fix API Routing - 404 on /api/public/categories

## The Problem

You're getting 404 on:
```
https://sera-inventory.com/api/public/categories
```

This means Apache isn't proxying requests to your Node.js backend.

## The Solution

You need to configure `.htaccess` to proxy `/api` requests to your Node.js app.

## Step 1: Check Node.js App is Running

First, verify your Node.js app is actually running:

### Via cPanel:
1. Go to: Setup Node.js App
2. Check status shows: "Running"
3. Note the port (probably 5000)

### Via SSH:
```bash
# Check if Node.js is running
ps aux | grep node

# Check if port 5000 is listening
netstat -tulpn | grep 5000

# Or
lsof -i :5000
```

If not running, start it in cPanel Node.js App interface.

## Step 2: Create/Update .htaccess

### Location:
`/home/serainve/public_html/.htaccess`

### Content:

```apache
# Apache Configuration for Sera Inventory
RewriteEngine On

# Proxy API requests to Node.js backend
RewriteCond %{REQUEST_URI} ^/api
RewriteRule ^api/(.*)$ http://127.0.0.1:5000/api/$1 [P,L]

# Enable proxy (if mod_proxy is available)
<IfModule mod_proxy.c>
  ProxyPreserveHost On
  ProxyPass /api http://127.0.0.1:5000/api
  ProxyPassReverse /api http://127.0.0.1:5000/api
</IfModule>

# Security Headers
Header set X-Content-Type-Options "nosniff"
Header set X-Frame-Options "DENY"
Header set X-XSS-Protection "1; mode=block"

# Disable directory browsing
Options -Indexes

# Enable compression
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/json
</IfModule>
```

## Step 3: Alternative - Use Passenger

If mod_proxy doesn't work, use Passenger:

### Create .htaccess in /home/serainve/public_html/:

```apache
# Passenger Configuration
PassengerEnabled off

# API Routing
RewriteEngine On
RewriteCond %{REQUEST_URI} ^/api
RewriteRule ^api/(.*)$ http://127.0.0.1:5000/api/$1 [P,L]
```

### Create .htaccess in /home/serainve/backend/:

```apache
# Enable Passenger for Node.js
PassengerEnabled on
PassengerAppRoot /home/serainve/backend
PassengerAppType node
PassengerStartupFile server.js
PassengerNodejs /usr/bin/node
```

## Step 4: Check Apache Modules

Some cPanel servers don't have mod_proxy enabled. Check with your host.

### Alternative: Use Node.js App URL

In cPanel Node.js App setup, you can set:
- Application URL: `api.sera-inventory.com`
- Or subdirectory: `/api`

This automatically handles routing.

## Step 5: Test Direct Backend Access

Test if backend is accessible directly:

### Via SSH:
```bash
# Test from server itself
curl http://127.0.0.1:5000/api/health
curl http://127.0.0.1:5000/api/public/categories
```

Should return JSON!

If this works but browser doesn't, it's a routing issue.

## Step 6: Check Node.js App Configuration

In cPanel Node.js App:

1. **Application Root:** `backend`
2. **Application URL:** Leave empty or set to `/api`
3. **Startup File:** `server.js`
4. **Port:** Should be 5000 (check .env file)

## Step 7: Simple Test

Create a test file to verify routing:

### Create: /home/serainve/public_html/test-api.php

```php
<?php
$ch = curl_init('http://127.0.0.1:5000/api/health');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "HTTP Code: " . $httpCode . "\n";
echo "Response: " . $response;
?>
```

Then visit: `https://sera-inventory.com/test-api.php`

Should show the API response!

## Common Issues

### Issue 1: mod_proxy not enabled

**Symptom:** .htaccess rules don't work

**Fix:** Contact hosting support to enable mod_proxy, or use Passenger

### Issue 2: Port mismatch

**Symptom:** Connection refused

**Fix:** Check Node.js app is running on port 5000:
```bash
# In .env file
PORT=5000

# Restart app
```

### Issue 3: Firewall blocking

**Symptom:** Can't connect to localhost:5000

**Fix:** Ensure firewall allows localhost connections (usually not an issue)

### Issue 4: Wrong Application Root

**Symptom:** App won't start or 404

**Fix:** In cPanel Node.js App, set Application Root to `backend` (not `api`)

## Quick Fix: Use Subdomain

If routing is too complex, use a subdomain:

1. **Create subdomain:** `api.sera-inventory.com`
2. **Point to:** `/home/serainve/backend`
3. **Setup Node.js App** for this subdomain
4. **Update frontend** to use: `https://api.sera-inventory.com`

## Verify Everything

### 1. Node.js app running:
```bash
ps aux | grep node
```

### 2. Port listening:
```bash
netstat -tulpn | grep 5000
```

### 3. Direct access works:
```bash
curl http://127.0.0.1:5000/api/health
```

### 4. Public access works:
```
https://sera-inventory.com/api/health
```

## Summary

The 404 means Apache isn't routing `/api` requests to your Node.js backend.

**Fix:**
1. ✅ Ensure Node.js app is running
2. ✅ Create/update .htaccess with proxy rules
3. ✅ Or use Passenger configuration
4. ✅ Or use subdomain for API
5. ✅ Test and verify

---

**After fixing routing, the API endpoints will work!**
