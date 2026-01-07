# Sera Inventory - cPanel Deployment Guide for Abayhosting

## Prerequisites
- Access to cPanel (you have sera-inventory.com domain)
- Node.js Application Manager in cPanel
- MySQL database access in cPanel
- SSH access (optional but recommended)

---

## Part 1: Database Setup (MySQL via cPanel)

### Step 1: Create Database
1. Log into **cPanel**
2. Navigate to **MySQL® Databases**
3. Create a new database: `serainve_inventory` (note: cPanel adds prefix)
4. Create a new MySQL user: `serainve_admin`
5. Set a strong password (save it!)
6. Add user to database with **ALL PRIVILEGES**

### Step 2: Note Database Credentials
You'll need these for `.env`:
```
DB_HOST=localhost
DB_USER=serainve_admin
DB_PASSWORD=<your-password>
DB_NAME=serainve_inventory
```

---

## Part 2: Backend Deployment (Node.js API)

### Step 1: Prepare Backend Files
The backend is already production-ready in the `/server` directory.

### Step 2: Upload Backend to cPanel
1. In cPanel, go to **File Manager**
2. Navigate to your domain's directory (e.g., `/home/serainve/sera-inventory.com/`)
3. Create a folder called `api` or `backend`
4. Upload ALL contents from `sera.com/server/` to this folder
   - You can use **File Manager Upload** or **FTP (FileZilla)**
   - Include: `server.js`, `package.json`, `routes/`, `controllers/`, etc.
   - **DO NOT** upload `node_modules/` folder

### Step 3: Create `.env` File
1. In the uploaded `backend` folder, create a file named `.env`
2. Copy contents from your local `server/.env.example`
3. Update with production values:

```env
# Database
DB_HOST=localhost
DB_USER=serainve_admin
DB_PASSWORD=YOUR_CPANEL_MYSQL_PASSWORD
DB_NAME=serainve_inventory

# JWT
JWT_SECRET=your-super-secure-random-string-here
JWT_EXPIRE=7d

# App URLs
SERVER_URL=https://sera-inventory.com/api
CLIENT_URL=https://sera-inventory.com

# Chapa Payment (Production Keys)
CHAPA_SECRET_KEY=CHASECK-XXXXXXXXXXXXX

# Email (Use cPanel Email or External SMTP)
EMAIL_HOST=mail.sera-inventory.com
EMAIL_PORT=465
EMAIL_USER=noreply@sera-inventory.com
EMAIL_PASS=your-email-password
EMAIL_FROM=noreply@sera-inventory.com

# Telegram Bot
TELEGRAM_BOT_TOKEN=XXXXXXXXX:XXXXXXXXXXXXXXXXXXXXXXX

# Environment
NODE_ENV=production
PORT=5000
```

### Step 4: Setup Node.js Application in cPanel
1. In cPanel, find **Setup Node.js App** (under Software section)
2. Click **Create Application**
3. Configure:
   - **Node.js version**: Select latest LTS (18.x or 20.x)
   - **Application mode**: Production
   - **Application root**: `/home/serainve/sera-inventory.com/backend`
   - **Application URL**: `sera-inventory.com/api` or use subdomain `api.sera-inventory.com`
   - **Application startup file**: `server.js`
   - **Environment variables**: Add all from `.env` file here as well (backup)

4. Click **Create**

### Step 5: Install Dependencies
1. In the Node.js App page, click **Run NPM Install**
2. Or via SSH Terminal in cPanel:
```bash
cd ~/sera-inventory.com/backend
npm install --production
```

### Step 6: Start Backend
1. Click **Start** or **Restart** in the Node.js App Manager
2. If using SSH:
```bash
node server.js
```

### Step 7: Test Backend
Visit: `https://sera-inventory.com/api/health`
Should return:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-12-30T..."
}
```

---

## Part 3: Frontend Deployment (Next.js Static/SSR)

### Option A: Static Export (Recommended for cPanel)

#### Step 1: Build for Production (on your local machine)
```bash
cd client
npm run build
```

This creates an optimized `.next` folder.

#### Step 2: Export to Static HTML (if needed)
If your cPanel doesn't support Node.js for frontend:
1. Update `client/next.config.js`:
```javascript
const nextConfig = {
    reactStrictMode: true,
    output: 'export', // Enable static export
    images: {
        unoptimized: true // Required for static export
    },
    env: {
        NEXT_PUBLIC_API_URL: 'https://sera-inventory.com/api',
    },
}
module.exports = nextConfig
```

2. Run:
```bash
npm run build
```

3. This creates an `out/` folder with static files

#### Step 3: Upload Frontend
1. In cPanel File Manager, navigate to `/home/serainve/public_html/` (or your domain root)
2. Upload contents of `client/out/` folder to this directory
3. Your landing page should now be accessible at `https://sera-inventory.com`

### Option B: Next.js with Node (if cPanel supports)
If your cPanel has advanced Node.js support:
1. Upload entire `client/` folder to `/home/serainve/sera-inventory.com/client`
2. Setup another Node.js app pointing to `client/`
3. Set startup command: `npm start`
4. Set environment: `NEXT_PUBLIC_API_URL=https://sera-inventory.com/api`

---

## Part 4: Configure .htaccess for URL Routing

Create/edit `.htaccess` in `public_html/`:

```apache
# Force HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# API Proxy (If backend is on subdirectory)
RewriteRule ^api/(.*)$ /backend/server.js/$1 [P,L]

# Next.js Static Routes
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.html [L]
```

---

## Part 5: Database Migration

### Run Schema Setup
1. Connect to MySQL via **phpMyAdmin** in cPanel
2. Select your database (`serainve_inventory`)
3. Run the schema from `server/database/schema.sql` (if you have it)
4. Or let the app auto-sync by accessing any API endpoint

---

## Part 6: SSL Certificate

1. In cPanel, go to **SSL/TLS Status**
2. Enable **AutoSSL** for your domain
3. Wait 5-10 minutes for cert to be issued
4. Verify by visiting `https://sera-inventory.com`

---

## Part 7: Verify Deployment

### Check LIST:
- [ ] Backend API is running: `https://sera-inventory.com/api/health`
- [ ] Frontend loads: `https://sera-inventory.com`
- [ ] Database connection works (try registering a user)
- [ ] Login + OTP email delivery works
- [ ] Payment initialization redirects to Chapa
- [ ] SSL certificate is active (green padlock in browser)

---

## Part 8: Monitoring & Logs

### View Logs in cPanel:
1. **Error Logs**: cPanel → Metrics → Errors
2. **Backend Logs**: SSH into server and run:
```bash
tail -f ~/sera-inventory.com/backend/logs/app.log
```

### Common Issues:
- **500 Error**: Check `.env` file, database credentials
- **404 on API**: Ensure Node.js app is running, check Application URL
- **CORS Error**: Update `SERVER_URL` and `CLIENT_URL` in `.env`
- **Database Connection Failed**: Verify DB credentials, ensure MySQL user has proper permissions

---

## Part 9: Performance Optimization

### Enable Compression
In `.htaccess`:
```apache
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
</IfModule>
```

### Enable Caching
```apache
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpg "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType application/javascript "access plus 1 month"
</IfModule>
```

---

## Troubleshooting

### Backend won't start:
```bash
# SSH into cPanel
cd ~/sera-inventory.com/backend
node server.js
# Check error output
```

### Frontend 404 errors:
- Ensure `index.html` is in root of `public_html`
- Check `.htaccess` rewrite rules

### Database issues:
- Test connection from phpMyAdmin
- Verify user has ALL PRIVILEGES
- Check firewall isn't blocking Node.js → MySQL

---

## Production Checklist
- [ ] All secrets are in `.env` (not hardcoded)
- [ ] `NODE_ENV=production` in backend
- [ ] Rate limiting is active
- [ ] SSL certificate installed
- [ ] Database backups configured in cPanel
- [ ] Email deliverability tested
- [ ] Chapa payment tested with real transactions
- [ ] Monitoring/alerting setup

---

**Your Sera Inventory system is now live on cPanel!** 🚀
