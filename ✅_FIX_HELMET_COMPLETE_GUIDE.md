# ✅ Complete Guide: Install Helmet and Fix Security Headers

## Current Situation

### ✅ What You Have
- `helmet` is in `package.json` (line 25: `"helmet": "^7.1.0"`)
- `server.js` imports helmet (line 3: `const helmet = require('helmet');`)
- `server.js` uses helmet (lines 35-50: full configuration)

### ❌ The Problem
- Helmet might not be INSTALLED on the server
- When you run `npm install`, it installs packages from package.json
- If you uploaded server.js without running `npm install`, helmet isn't there!

## The Fix (3 Options)

### Option 1: Install via cPanel Terminal (Fastest)

```bash
# Step 1: Open cPanel → Terminal

# Step 2: Navigate to backend folder
cd public_html/backend

# Step 3: Install helmet
npm install helmet

# Step 4: Verify installation
ls node_modules | grep helmet
# Should show: helmet

# Step 5: Restart backend
# Go to cPanel → Setup Node.js App → Click "Restart"
```

### Option 2: Run NPM Install in cPanel (Easiest)

```
1. cPanel → Setup Node.js App
2. Click on your backend application
3. Scroll down to "Detected configuration files"
4. Click "Run NPM Install" button
5. Wait for completion (may take 1-2 minutes)
6. Click "Restart" button
7. Done!
```

### Option 3: Upload package.json and Install

```
1. Make sure package.json has helmet:
   "helmet": "^7.1.0" ✅ (it does!)

2. Upload package.json to:
   /public_html/backend/package.json

3. cPanel → Setup Node.js App
4. Click "Run NPM Install"
5. Click "Restart"
```

## Verification Steps

### Step 1: Check if Helmet is Installed

**Via cPanel Terminal:**
```bash
cd public_html/backend
ls node_modules | grep helmet
```

If you see `helmet` → It's installed ✅  
If nothing → Not installed ❌

### Step 2: Check if Helmet is Working

**Via Browser:**
1. Open: `https://sera-inventory.com`
2. Press `F12` (DevTools)
3. Click "Network" tab
4. Refresh page (F5)
5. Click any request in the list
6. Look at "Response Headers" section

**You should see:**
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; ...
```

If you see these headers → Helmet is working! ✅

### Step 3: Run Security Scan Again

1. Go to: Admin → Security
2. Click "Run Scan"
3. The "Security headers" warning should be GONE! ✅

## What Helmet Does

Helmet adds these security headers:

| Header | Protection |
|--------|-----------|
| X-Content-Type-Options | Prevents MIME sniffing attacks |
| X-Frame-Options | Prevents clickjacking |
| Strict-Transport-Security | Forces HTTPS |
| Content-Security-Policy | Prevents XSS attacks |
| X-XSS-Protection | Additional XSS protection |

## Your server.js Configuration

Your server.js already has excellent Helmet configuration:

```javascript
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    },
    frameguard: { action: 'deny' },
    noSniff: true,
    xssFilter: true,
}));
```

This is production-ready! You just need to install the package.

## After Installing Helmet

### Your Security Score Will Be:

**Before:**
- Score: 95/100
- Issues: 3 (JWT_EXPIRES_IN, BCRYPT_ROUNDS, Helmet)

**After Installing Helmet:**
- Score: 97/100
- Issues: 2 (JWT_EXPIRES_IN, BCRYPT_ROUNDS)

**After Adding .env Config:**
```env
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
```
- Score: 100/100 🎉
- Issues: 0

## Quick Commands Summary

```bash
# Install helmet
cd public_html/backend
npm install helmet

# Verify installation
ls node_modules | grep helmet

# Check package.json
cat package.json | grep helmet

# Restart backend (do in cPanel UI)
```

## Troubleshooting

### "npm: command not found"
→ Use cPanel "Setup Node.js App" → "Run NPM Install" instead

### "Cannot find module 'helmet'"
→ Helmet not installed, run `npm install helmet`

### Headers still not showing
→ Clear browser cache (Ctrl+Shift+R)
→ Check if backend restarted
→ Verify helmet is in node_modules folder

### Security scan still shows warning
→ Wait 5 seconds after restart
→ Run scan again
→ Check browser DevTools for headers

## Final Checklist

- [ ] Helmet is in package.json (✅ Already there!)
- [ ] Run `npm install helmet` or "Run NPM Install"
- [ ] Restart backend in cPanel
- [ ] Verify headers in browser DevTools
- [ ] Run security scan again
- [ ] Warning should be gone!

## Next Steps

After fixing Helmet:

1. Add to `.env` file:
   ```env
   JWT_EXPIRES_IN=7d
   BCRYPT_ROUNDS=12
   ```

2. Restart backend

3. Run security scan

4. Score: 100/100! 🎉

---

**Do this now:** Run `npm install helmet` in cPanel Terminal, then restart your backend!
