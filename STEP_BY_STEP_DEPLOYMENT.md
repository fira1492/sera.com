# 🚀 SERA INVENTORY - COMPLETE DEPLOYMENT GUIDE
## Step-by-Step: Backend + Frontend to cPanel

---

# 📋 BEFORE YOU START

## ✅ Prerequisites Checklist:
- [ ] cPanel access credentials
- [ ] Domain: sera-inventory.com configured in cPanel
- [ ] Production Chapa API key
- [ ] Email SMTP credentials (for OTP)
- [ ] Files ready in `deploy_package/` folder

---

# PHASE 1: DATABASE SETUP (10 minutes)

## Step 1.1: Create MySQL Database

1. **Login to cPanel**
   - Go to: `https://your-cpanel-url.com`
   - Enter your cPanel username and password

2. **Find MySQL® Databases**
   - In cPanel dashboard, scroll to **"Databases"** section
   - Click **"MySQL® Databases"**

3. **Create New Database**
   - Under "Create New Database"
   - Enter database name: `inventory`
   - Click **"Create Database"**
   - ✅ Note the full name: `cpses_sepct9i605_inventory` (cPanel adds prefix)

4. **Create MySQL User**
   - Scroll down to "MySQL Users" section
   - Under "Add New User":
     - Username: `admin`
     - Password: Click "Password Generator" for strong password
     - **COPY THE PASSWORD!** You'll need it!
   - Click **"Create User"**
   - ✅ Note the full username: `cpses_sepct9i605_admin`

5. **Add User to Database**
   - Scroll to "Add User To Database"
   - User: Select `cpses_sepct9i605_admin`
   - Database: Select `cpses_sepct9i605_inventory`
   - Click **"Add"**

6. **Grant Privileges**
   - Check **"ALL PRIVILEGES"** (top checkbox)
   - Click **"Make Changes"**
   - ✅ You should see "User added to database"

7. **Write Down Your Credentials** ✍️
   ```
   Database Host: localhost
   Database Name: cpses_sepct9i605_inventory
   Database User: cpses_sepct9i605_admin
   Database Password: [your-generated-password]
   ```

---

## Step 1.2: Import Database Schema

1. **Open phpMyAdmin**
   - In cPanel, find **"phpMyAdmin"** (in Databases section)
   - Click to open

2. **Select Your Database**
   - On the left sidebar, click your database name
   - Should be: `cpses_sepct9i605_inventory`

3. **Import Schema**
   - Click the **"Import"** tab at the top
   - Click **"Choose File"** button
   - Navigate to: `deploy_package/database/schema_cpanel_COMPLETE.sql`
   - Select the file
   - Format should auto-select as "SQL"
   - Click **"Go"** at the bottom

4. **Verify Import Success**
   - You should see: ✅ "Import has been successfully finished"
   - Click on your database name in the left sidebar again
   - **Verify 15 tables exist:**
     ```
     ✓ activity_logs
     ✓ broadcasts
     ✓ commissions
     ✓ customers
     ✓ inventory
     ✓ products
     ✓ returns
     ✓ roles
     ✓ sale_items
     ✓ sales
     ✓ settings
     ✓ shops
     ✓ telegram_settings
     ✓ transactions
     ✓ users
     ```

---

## Step 1.3: Create Admin User

1. **In phpMyAdmin, click the "SQL" tab** (at the top)

2. **Copy and paste this SQL:**
   ```sql
   INSERT INTO users (name, email, password, role_id, status) 
   VALUES (
       'System Admin', 
       'admin@sera.com', 
       '$2a$10$vQHnj3/r8eYVGZ7K5m5jyOXNxP3DVEh3ZkxF4KJ9C8YbXKmV85rKm', 
       1, 
       'active'
   );
   ```

3. **Click "Go"**
   - You should see: ✅ "1 row inserted"

4. **Verify Admin User Created:**
   - Click on **"users"** table in left sidebar
   - Click **"Browse"** tab
   - You should see: System Admin | admin@sera.com

**Default Admin Login:**
- Email: `admin@sera.com`
- Password: `admin123`
- ⚠️ **Change this password after first login!**

✅ **DATABASE SETUP COMPLETE!**

---

# PHASE 2: BACKEND DEPLOYMENT (15 minutes)

## Step 2.1: Upload Backend Files

1. **Open File Manager in cPanel**
   - In cPanel dashboard, find **"File Manager"**
   - Click to open

2. **Navigate to Your Domain Folder**
   - In File Manager, navigate to:
   - `/home/cpses_sepct9i605/sera-inventory.com/`
   - (Or wherever your domain points)

3. **Create Backend Folder**
   - Click **"+ Folder"** button
   - Name: `backend`
   - Click **"Create New Folder"**

4. **Enter Backend Folder**
   - Double-click the `backend` folder to open it

5. **Upload Backend Files**
   - Click **"Upload"** button at the top
   - In the upload window, click **"Select File"**
   - Navigate to: `c:\Users\FIRA\Desktop\sera.com\deploy_package\backend\`
   - Select **ALL FILES** (Ctrl+A):
     - server.js
     - package.json
     - package-lock.json
     - .env.example
     - All folders (controllers, routes, middleware, config, utils, models)
   - Wait for upload to complete (you'll see progress)
   - ✅ All files uploaded

   **Alternative (if many files): Upload as ZIP**
   - Zip the entire `backend/` folder on your computer
   - Upload the zip file to cPanel
   - Right-click the zip → Extract
   - Delete the zip after extraction

**⚠️ IMPORTANT: Do NOT upload `node_modules/` folder!**

---

## Step 2.2: Create .env File

1. **In File Manager (still in backend folder)**
   - Click **"+ File"** button
   - Name: `.env`
   - Click **"Create New File"**

2. **Edit the .env File**
   - Right-click `.env` → **"Edit"**
   - Click **"Edit"** in the popup

3. **Copy and Paste This Configuration:**
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_USER=cpses_sepct9i605_admin
   DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE
   DB_NAME=cpses_sepct9i605_inventory

   # JWT Configuration
   JWT_SECRET=sera_inv_super_secret_key_2025_change_this_to_random_64_chars
   JWT_EXPIRE=7d

   # Application URLs
   SERVER_URL=https://sera-inventory.com/api
   CLIENT_URL=https://sera-inventory.com

   # Chapa Payment Gateway (Production)
   CHAPA_SECRET_KEY=YOUR_PRODUCTION_CHAPA_KEY_HERE

   # Email Configuration (cPanel Email)
   EMAIL_HOST=mail.sera-inventory.com
   EMAIL_PORT=465
   EMAIL_USER=noreply@sera-inventory.com
   EMAIL_PASS=YOUR_EMAIL_PASSWORD_HERE
   EMAIL_FROM=noreply@sera-inventory.com

   # Telegram Bot (Optional)
   TELEGRAM_BOT_TOKEN=YOUR_TELEGRAM_BOT_TOKEN

   # Environment
   NODE_ENV=production
   PORT=5000
   ```

4. **Update the Values:**
   - Replace `YOUR_MYSQL_PASSWORD_HERE` with your actual MySQL password from Step 1.1
   - Replace `YOUR_PRODUCTION_CHAPA_KEY_HERE` with your Chapa production API key
   - Replace email settings with your actual email credentials
   - Generate a random JWT_SECRET (64 characters) or use: https://randomkeygen.com/
   - (Optional) Add Telegram bot token if you have one

5. **Save the File**
   - Click **"Save Changes"** (top right)
   - Click **"Close"**

✅ **.env file created**

---

## Step 2.3: Setup Node.js Application

1. **In cPanel, Find "Setup Node.js App"**
   - Go back to cPanel main dashboard
   - Look in **"Software"** section
   - Click **"Setup Node.js App"**

2. **Create Application**
   - Click **"Create Application"** button

3. **Configure Application:**
   Fill in these fields:

   - **Node.js version:** Select `20.x.x` or `18.x.x` (Latest LTS)
   - **Application mode:** `Production`
   - **Application root:** `/home/cpses_sepct9i605/sera-inventory.com/backend`
   - **Application URL:** `sera-inventory.com/api`
   - **Application startup file:** `server.js`
   - **Passenger log file:** Leave default
   
4. **Click "Create"**
   - Wait for the app to be created
   - ✅ You should see "Success" message

---

## Step 2.4: Install Dependencies

**Option A: Using cPanel Interface (Easier)**

1. On the Node.js App page, you should see your app listed
2. Click **"Run NPM Install"** button
3. Wait for it to complete (may take 2-3 minutes)
4. ✅ You should see "Success"

**Option B: Using SSH Terminal (Advanced)**

1. In cPanel, open **"Terminal"**
2. Run these commands:
   ```bash
   cd ~/sera-inventory.com/backend
   npm install --production
   ```
3. Wait for installation to complete

---

## Step 2.5: Start the Backend

1. **In the Node.js App page**
   - Find your application in the list
   - Click **"Start"** or **"Restart"** button
   - Wait for status to show **"Running"** ✅

2. **Check Application Status:**
   - Status should be: 🟢 **Running**
   - If stopped: Click "Start"
   - If error: Check the error log

---

## Step 2.6: Test Backend

1. **Open your browser**
2. **Visit:** `https://sera-inventory.com/api/health`
3. **You should see:**
   ```json
   {
     "success": true,
     "message": "Server is running",
     "timestamp": "2025-12-30T..."
   }
   ```

✅ **If you see this, BACKEND IS WORKING!** 🎉

**If you see an error:**
- Check the Node.js app status in cPanel
- Check the error logs in cPanel → Metrics → Errors
- Verify your `.env` file has correct values
- Ensure database connection is working

✅ **BACKEND DEPLOYMENT COMPLETE!**

---

# PHASE 3: FRONTEND DEPLOYMENT (20 minutes)

## Step 3.1: Build Frontend (On Your Local Machine)

1. **Open Terminal/PowerShell on your computer**
   - Press `Windows + R`
   - Type: `powershell`
   - Press Enter

2. **Navigate to Client Folder:**
   ```powershell
   cd c:\Users\FIRA\Desktop\sera.com\client
   ```

3. **Install Dependencies (if not done):**
   ```powershell
   npm install
   ```
   - Wait for installation to complete

4. **Update Environment Variable:**
   - Open `client\.env.local` (create if doesn't exist)
   - Add:
     ```env
     NEXT_PUBLIC_API_URL=https://sera-inventory.com/api
     ```

5. **Update next.config.js for Static Export:**
   - Open `client\next.config.js`
   - Replace contents with:
   ```javascript
   /** @type {import('next').NextConfig} */
   const nextConfig = {
       reactStrictMode: true,
       output: 'export',
       images: {
           unoptimized: true
       },
       env: {
           NEXT_PUBLIC_API_URL: 'https://sera-inventory.com/api',
       },
       trailingSlash: true,
   }
   
   module.exports = nextConfig
   ```

6. **Build the Frontend:**
   ```powershell
   npm run build
   ```
   - This will create an `out/` folder
   - Wait for build to complete (2-5 minutes)
   - ✅ You should see "Export successful"

✅ **Build Complete! The `out/` folder contains your static website**

---

## Step 3.2: Upload Frontend Files to cPanel

1. **Back to cPanel File Manager**
   - Navigate to: `/home/cpses_sepct9i605/public_html/`
   - This is your website's root folder

2. **Clear Existing Files (if any)**
   - If there are existing files, you may want to:
     - Create a backup folder
     - Move old files there
   - Or delete default cPanel files (like `cgi-bin`, default HTML)

3. **Upload Frontend Files**
   
   **Option A: Direct Upload (Small projects)**
   - In File Manager, click **"Upload"**
   - Navigate to: `c:\Users\FIRA\Desktop\sera.com\client\out\`
   - Select **ALL FILES and FOLDERS** in the `out/` folder
   - Upload them
   - Wait for upload to complete

   **Option B: ZIP Upload (Recommended for faster upload)**
   - On your computer, zip the entire contents of `client\out\` folder
     - Open `client\out\`
     - Select all files and folders (Ctrl+A)
     - Right-click → Send to → Compressed (zipped) folder
     - Name it: `frontend.zip`
   - In cPanel File Manager (in `public_html/`):
     - Click **"Upload"**
     - Select `frontend.zip`
     - Wait for upload
   - After upload:
     - Right-click `frontend.zip` → **"Extract"**
     - Delete `frontend.zip` after extraction

4. **Verify Files in public_html:**
   - You should see these files/folders:
     ```
     ✓ index.html
     ✓ _next/ (folder)
     ✓ admin/ (folder)
     ✓ dashboard/ (folder)
     ✓ login/ (folder)
     ✓ subscription/ (folder)
     ✓ 404.html
     ✓ favicon.ico
     ... and other folders/files
     ```

✅ **Frontend files uploaded**

---

## Step 3.3: Create .htaccess File

1. **In File Manager (public_html folder)**
   - Check if `.htaccess` file exists
   - If yes: Right-click → Edit
   - If no: Click "+ File" → Name: `.htaccess` → Create → Edit

2. **Add This Configuration:**
   ```apache
   # Force HTTPS
   RewriteEngine On
   RewriteCond %{HTTPS} off
   RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

   # Enable CORS for API
   <IfModule mod_headers.c>
       Header set Access-Control-Allow-Origin "*"
       Header set Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS"
       Header set Access-Control-Allow-Headers "Content-Type, Authorization"
   </IfModule>

   # Compression
   <IfModule mod_deflate.c>
       AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript application/json
   </IfModule>

   # Browser Caching
   <IfModule mod_expires.c>
       ExpiresActive On
       ExpiresByType image/jpg "access plus 1 year"
       ExpiresByType image/jpeg "access plus 1 year"
       ExpiresByType image/png "access plus 1 year"
       ExpiresByType image/webp "access plus 1 year"
       ExpiresByType image/svg+xml "access plus 1 year"
       ExpiresByType text/css "access plus 1 month"
       ExpiresByType application/javascript "access plus 1 month"
       ExpiresByType application/json "access plus 1 week"
   </IfModule>

   # Security Headers
   <IfModule mod_headers.c>
       Header set X-Content-Type-Options "nosniff"
       Header set X-Frame-Options "SAMEORIGIN"
       Header set X-XSS-Protection "1; mode=block"
       Header set Referrer-Policy "strict-origin-when-cross-origin"
   </IfModule>

   # Next.js Static Routes - Handle client-side routing
   <IfModule mod_rewrite.c>
       RewriteEngine On
       RewriteBase /
       
       # Don't rewrite files or directories
       RewriteCond %{REQUEST_FILENAME} !-f
       RewriteCond %{REQUEST_FILENAME} !-d
       
       # Rewrite everything else to index.html
       RewriteRule ^(.*)$ /index.html [L]
   </IfModule>

   # Prevent directory browsing
   Options -Indexes

   # Protect .env files
   <FilesMatch "^\.env">
       Order allow,deny
       Deny from all
   </FilesMatch>
   ```

3. **Save the File**
   - Click "Save Changes"
   - Click "Close"

✅ **.htaccess configured**

---

## Step 3.4: Test Frontend

1. **Open your browser**
2. **Visit:** `https://sera-inventory.com`
3. **You should see:**
   - Your Sera Inventory landing page
   - Login button
   - Navigation menu

4. **Test Login:**
   - Click "Login" or go to: `https://sera-inventory.com/login`
   - Enter: `admin@sera.com`
   - Password: `admin123`
   - You should receive OTP email (if email configured)
   - Or direct login if OTP is optional

✅ **If website loads, FRONTEND IS WORKING!** 🎉

✅ **FRONTEND DEPLOYMENT COMPLETE!**

---

# PHASE 4: SSL CERTIFICATE (5 minutes)

## Step 4.1: Enable AutoSSL

1. **In cPanel, find "SSL/TLS Status"**
   - In Security section
   - Click **"SSL/TLS Status"**

2. **Enable AutoSSL for Your Domain**
   - Find `sera-inventory.com` in the list
   - Check the box next to it
   - Click **"Run AutoSSL"**

3. **Wait for Certificate**
   - Takes 5-10 minutes
   - Status should change to: ✅ "AutoSSL certificate installed"

4. **Verify HTTPS:**
   - Visit: `https://sera-inventory.com`
   - You should see 🔒 green padlock in browser

✅ **SSL CERTIFICATE ACTIVE!**

---

# PHASE 5: FINAL VERIFICATION (10 minutes)

## ✅ Complete Checklist:

### Database:
- [ ] 15 tables created in MySQL
- [ ] Admin user exists (admin@sera.com)
- [ ] Database credentials correct in `.env`

### Backend:
- [ ] Backend files uploaded to `~/backend/`
- [ ] `.env` file created with production values
- [ ] Node.js app status: **Running**
- [ ] `/api/health` returns success
- [ ] Test API endpoint works

### Frontend:
- [ ] Frontend files in `public_html/`
- [ ] `.htaccess` file configured
- [ ] Website loads at `https://sera-inventory.com`
- [ ] Navigation works
- [ ] Login page accessible

### Security:
- [ ] SSL certificate installed (🔒 green padlock)
- [ ] HTTPS redirect working
- [ ] All `.env` files secure
- [ ] Default passwords changed

### Testing:
- [ ] Can register new user
- [ ] OTP email delivery works
- [ ] Can login to dashboard
- [ ] Admin panel accessible
- [ ] Can create shop
- [ ] Payment initialization works

---

# 🎉 DEPLOYMENT COMPLETE!

Your Sera Inventory system is now live at:

**🌐 Frontend:** https://sera-inventory.com  
**⚙️ Backend API:** https://sera-inventory.com/api  
**👤 Admin Login:** admin@sera.com / admin123

---

# 🆘 TROUBLESHOOTING

## Backend Not Starting:

**Problem:** Node.js app shows "Stopped" or error

**Solutions:**
1. Check `.env` file exists and has correct values
2. Check database credentials are correct
3. In Node.js app page, click "View Error Log"
4. Common issues:
   - Wrong DB password
   - Missing dependencies (run npm install again)
   - Port conflict

## Frontend 404 Errors:

**Problem:** Pages show 404 or "Not Found"

**Solutions:**
1. Verify `index.html` exists in `public_html/`
2. Check `.htaccess` exists and has rewrite rules
3. Clear browser cache (Ctrl+F5)
4. Verify all files uploaded correctly

## Database Connection Failed:

**Problem:** Backend can't connect to database

**Solutions:**
1. Test connection in phpMyAdmin
2. Verify DB credentials in `.env`:
   - DB_HOST=localhost (not 127.0.0.1)
   - Use FULL database name with prefix
3. Check user has ALL PRIVILEGES
4. Restart Node.js app

## SSL Not Working:

**Problem:** No green padlock or certificate error

**Solutions:**
1. Wait 10-15 minutes (AutoSSL takes time)
2. Check domain DNS is pointing correctly
3. Try manual SSL installation in cPanel
4. Contact hosting support

## Email Not Sending:

**Problem:** OTP emails not received

**Solutions:**
1. Verify email credentials in `.env`
2. Test email account in cPanel → Email Accounts
3. Check spam folder
4. Try different SMTP port (587 or 465)
5. Enable "Allow less secure apps" if using Gmail

---

# 📞 NEED HELP?

If you encounter issues:

1. **Check Error Logs:**
   - cPanel → Metrics → Errors
   - Node.js App → View Error Log

2. **Check Documentation:**
   - `FINAL_DEPLOYMENT_CHECKLIST.md`
   - `CPANEL_DEPLOYMENT.md`

3. **Common Files:**
   - Backend `.env` at: `~/backend/.env`
   - Frontend at: `~/public_html/`
   - Logs at: cPanel → Metrics

---

**Deployment Guide Version:** 1.0  
**Created:** December 30, 2025  
**Status:** ✅ Complete & Ready
