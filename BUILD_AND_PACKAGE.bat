@echo off
echo ========================================
echo Build Frontend and Package for cPanel
echo ========================================
echo.

REM Step 1: Build Frontend
echo ========================================
echo STEP 1: Building Frontend
echo ========================================
echo.

cd client

echo Installing dependencies...
call npm install

echo.
echo Backing up middleware...
if exist middleware.js (
    ren middleware.js middleware.js.backup
    echo Middleware temporarily disabled for static export
)

echo.
echo Building Next.js application...
set NODE_ENV=production
set NEXT_PUBLIC_API_URL=https://sera-inventory.com/api
call npm run build

echo.
echo Restoring middleware...
if exist middleware.js.backup (
    ren middleware.js.backup middleware.js
    echo Middleware restored
)

cd ..

if not exist client\out (
    echo.
    echo ERROR: Build failed! out folder not created.
    echo Check the errors above.
    pause
    exit /b 1
)

echo.
echo ✅ Frontend build successful!
echo.

REM Step 2: Create Deployment Package
echo ========================================
echo STEP 2: Creating Deployment Package
echo ========================================
echo.

if exist cpanel_deploy rmdir /s /q cpanel_deploy
mkdir cpanel_deploy
mkdir cpanel_deploy\backend
mkdir cpanel_deploy\public
mkdir cpanel_deploy\database

echo Copying backend files...
xcopy /E /I /Y deploy_package\backend\*.* cpanel_deploy\backend
if exist cpanel_deploy\backend\.env del cpanel_deploy\backend\.env
if exist cpanel_deploy\backend\node_modules rmdir /s /q cpanel_deploy\backend\node_modules

echo.
echo Copying frontend build (out folder)...
xcopy /E /I /Y client\out\*.* cpanel_deploy\public

echo.
echo Copying database migrations...
if exist deploy_package\database (
    xcopy /E /I /Y deploy_package\database\*.* cpanel_deploy\database
)

echo.
echo Creating .htaccess...
(
echo # Apache Configuration for Sera Inventory
echo.
echo RewriteEngine On
echo.
echo # API Routes - Proxy to Node.js backend
echo RewriteCond %%{REQUEST_URI} ^/api
echo RewriteRule ^api/(.*)$ http://localhost:5000/api/$1 [P,L]
echo.
echo # Frontend - Serve static files from /public
echo RewriteCond %%{REQUEST_FILENAME} !-f
echo RewriteCond %%{REQUEST_FILENAME} !-d
echo RewriteRule ^(.*)$ /public/$1 [L]
echo.
echo # Security Headers
echo Header set X-Content-Type-Options "nosniff"
echo Header set X-Frame-Options "DENY"
echo Header set X-XSS-Protection "1; mode=block"
echo Header set Strict-Transport-Security "max-age=31536000; includeSubDomains"
echo.
echo # Disable directory browsing
echo Options -Indexes
echo.
echo # Enable compression
echo ^<IfModule mod_deflate.c^>
echo   AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
echo ^</IfModule^>
) > cpanel_deploy\.htaccess

echo.
echo Creating environment templates...
(
echo # Backend Environment Variables
echo # Copy this to backend/.env and configure
echo.
echo PORT=5000
echo NODE_ENV=production
echo.
echo DB_HOST=localhost
echo DB_USER=your_cpanel_db_user
echo DB_PASSWORD=your_db_password
echo DB_NAME=your_db_name
echo DB_PORT=3306
echo.
echo # Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
echo JWT_SECRET=CHANGE_THIS_MINIMUM_32_CHARACTERS
echo JWT_EXPIRE=7d
echo.
echo CLIENT_URL=https://yourdomain.com
echo SERVER_URL=https://yourdomain.com
echo.
echo CHAPA_SECRET_KEY=your_chapa_key
echo TELEGRAM_BOT_TOKEN=your_telegram_token
echo ENABLE_TELEGRAM_POLLING=false
) > cpanel_deploy\backend\.env.example

echo.
echo Copying documentation...
copy SERVER_OVERVIEW.md cpanel_deploy\ 2>nul
copy CPANEL_DEPLOYMENT_GUIDE.md cpanel_deploy\ 2>nul
copy SECURITY_QUICK_REFERENCE.md cpanel_deploy\ 2>nul
copy SECURITY_FIXES_APPLIED.md cpanel_deploy\ 2>nul
copy run_public_shop_migration.js cpanel_deploy\ 2>nul

echo.
echo Creating deployment guide...
(
echo ========================================
echo SERA INVENTORY - DEPLOYMENT PACKAGE
echo ========================================
echo.
echo PACKAGE CONTENTS:
echo   /backend   - Node.js API server
echo   /public    - Static frontend files (built)
echo   /database  - SQL migrations
echo   .htaccess  - Apache configuration
echo.
echo ========================================
echo DEPLOYMENT STEPS:
echo ========================================
echo.
echo 1. UPLOAD TO CPANEL
echo    - Upload sera_deployment.zip to cPanel File Manager
echo    - Extract in public_html folder
echo.
echo 2. SETUP DATABASE
echo    - Create MySQL database in cPanel
echo    - Import files from /database/migrations/
echo    - Note: database name, username, password
echo.
echo 3. CONFIGURE BACKEND
echo    - Copy backend/.env.example to backend/.env
echo    - Edit backend/.env with your credentials
echo    - Generate JWT_SECRET:
echo      node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
echo.
echo 4. SETUP NODE.JS APP
echo    - In cPanel, go to "Setup Node.js App"
echo    - Application root: /public_html/backend
echo    - Application URL: /api or api.yourdomain.com
echo    - Startup file: server.js
echo    - Node.js version: 18.x or higher
echo    - Click "Create"
echo.
echo 5. INSTALL BACKEND DEPENDENCIES
echo    - In Node.js App interface, click "Run NPM Install"
echo    - Or via SSH: cd backend ^&^& npm install --production
echo.
echo 6. START BACKEND
echo    - Click "Start" in Node.js App interface
echo    - Verify: https://yourdomain.com/api/health
echo.
echo 7. CONFIGURE DOMAIN
echo    - Point domain to /public_html
echo    - Frontend files are in /public folder
echo    - .htaccess handles routing
echo.
echo 8. ENABLE HTTPS
echo    - Install SSL certificate in cPanel
echo    - Force HTTPS in .htaccess
echo.
echo ========================================
echo WHAT'S INCLUDED:
echo ========================================
echo.
echo ✅ Backend server (ready to run)
echo ✅ Frontend (pre-built static files)
echo ✅ Database migrations
echo ✅ Apache configuration
echo ✅ Environment templates
echo ✅ Complete documentation
echo.
echo ========================================
echo TESTING:
echo ========================================
echo.
echo Backend API:
echo   https://yourdomain.com/api/health
echo.
echo Frontend:
echo   https://yourdomain.com
echo.
echo Public Search:
echo   https://yourdomain.com/api/public/categories
echo.
echo ========================================
echo SECURITY CHECKLIST:
echo ========================================
echo.
echo [ ] Strong JWT_SECRET set (32+ characters)
echo [ ] Database credentials secured
echo [ ] HTTPS/SSL enabled
echo [ ] .env file permissions: 600
echo [ ] Firewall configured
echo [ ] Rate limiting active
echo.
echo ========================================
echo DOCUMENTATION:
echo ========================================
echo.
echo - SERVER_OVERVIEW.md
echo - CPANEL_DEPLOYMENT_GUIDE.md
echo - SECURITY_QUICK_REFERENCE.md
echo - SECURITY_FIXES_APPLIED.md
echo.
echo ========================================
) > cpanel_deploy\DEPLOYMENT_INSTRUCTIONS.txt

echo.
echo ========================================
echo STEP 3: Creating ZIP Package
echo ========================================
echo.
echo Creating sera_deployment.zip...
powershell -command "Compress-Archive -Path cpanel_deploy\* -DestinationPath sera_deployment.zip -Force"

echo.
echo ========================================
echo SUCCESS! Package Created
echo ========================================
echo.
echo File: sera_deployment.zip
echo Size: 
powershell -command "(Get-Item sera_deployment.zip).Length / 1MB | ForEach-Object { '{0:N2} MB' -f $_ }"
echo.
echo PACKAGE CONTENTS:
echo   ✅ Backend server (Node.js)
echo   ✅ Frontend (pre-built static files in /public)
echo   ✅ Database migrations
echo   ✅ .htaccess configuration
echo   ✅ Environment templates
echo   ✅ Complete documentation
echo.
echo ========================================
echo NEXT STEPS:
echo ========================================
echo.
echo 1. Upload sera_deployment.zip to cPanel
echo 2. Extract in public_html
echo 3. Follow DEPLOYMENT_INSTRUCTIONS.txt
echo 4. Configure backend/.env
echo 5. Setup Node.js app
echo 6. Start backend server
echo 7. Test!
echo.
echo ========================================
echo IMPORTANT:
echo ========================================
echo.
echo - Frontend is PRE-BUILT (no build needed on server)
echo - Just configure backend and start Node.js app
echo - Set strong JWT_SECRET (32+ characters)
echo - Enable HTTPS/SSL
echo.
echo Ready to upload to cPanel!
echo.
pause
