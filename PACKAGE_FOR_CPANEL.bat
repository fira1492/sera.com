@echo off
echo ========================================
echo Packaging Sera for cPanel Deployment
echo ========================================
echo.
echo This will create a deployment package without building.
echo You can build on the server or deploy source code.
echo.

echo Step 1: Creating deployment folder...
if exist cpanel_deploy rmdir /s /q cpanel_deploy
mkdir cpanel_deploy
mkdir cpanel_deploy\backend
mkdir cpanel_deploy\frontend
mkdir cpanel_deploy\database

echo.
echo Step 2: Copying backend files...
xcopy /E /I /Y deploy_package\backend\*.* cpanel_deploy\backend
if exist cpanel_deploy\backend\.env del cpanel_deploy\backend\.env
if exist cpanel_deploy\backend\node_modules rmdir /s /q cpanel_deploy\backend\node_modules

echo.
echo Step 3: Copying frontend files...
xcopy /E /I /Y client\*.* cpanel_deploy\frontend
if exist cpanel_deploy\frontend\.env.local del cpanel_deploy\frontend\.env.local
if exist cpanel_deploy\frontend\node_modules rmdir /s /q cpanel_deploy\frontend\node_modules
if exist cpanel_deploy\frontend\.next rmdir /s /q cpanel_deploy\frontend\.next

echo.
echo Step 4: Copying database migrations...
if exist deploy_package\database (
    xcopy /E /I /Y deploy_package\database\*.* cpanel_deploy\database
)

echo.
echo Step 5: Copying documentation...
copy CPANEL_DEPLOYMENT_GUIDE.md cpanel_deploy\ 2>nul
copy SECURITY_QUICK_REFERENCE.md cpanel_deploy\ 2>nul
copy SECURITY_FIXES_APPLIED.md cpanel_deploy\ 2>nul
copy SECURITY_AUDIT_2024.md cpanel_deploy\ 2>nul
copy run_public_shop_migration.js cpanel_deploy\ 2>nul

echo.
echo Step 6: Creating .htaccess...
(
echo # Apache Configuration for Sera Inventory
echo.
echo # Enable Rewrite Engine
echo RewriteEngine On
echo.
echo # API Routes - Proxy to Node.js backend
echo RewriteCond %%{REQUEST_URI} ^/api
echo RewriteRule ^api/(.*)$ http://localhost:5000/api/$1 [P,L]
echo.
echo # Frontend - Serve from /frontend folder
echo RewriteCond %%{REQUEST_FILENAME} !-f
echo RewriteCond %%{REQUEST_FILENAME} !-d
echo RewriteRule ^(.*)$ /frontend/$1 [L]
echo.
echo # Security Headers
echo Header set X-Content-Type-Options "nosniff"
echo Header set X-Frame-Options "DENY"
echo Header set X-XSS-Protection "1; mode=block"
echo.
echo # Disable directory browsing
echo Options -Indexes
) > cpanel_deploy\.htaccess

echo.
echo Step 7: Creating environment templates...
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

(
echo # Frontend Environment Variables  
echo # Copy this to frontend/.env.local and configure
echo.
echo NEXT_PUBLIC_API_URL=https://yourdomain.com/api
) > cpanel_deploy\frontend\.env.example

echo.
echo Step 8: Creating deployment guide...
(
echo ========================================
echo SERA INVENTORY - CPANEL DEPLOYMENT
echo ========================================
echo.
echo PACKAGE CONTENTS:
echo   /backend   - Node.js API server
echo   /frontend  - Next.js application
echo   /database  - SQL migrations
echo   .htaccess  - Apache config
echo.
echo ========================================
echo DEPLOYMENT INSTRUCTIONS
echo ========================================
echo.
echo 1. UPLOAD TO CPANEL
echo    - Upload sera_cpanel_package.zip to cPanel File Manager
echo    - Navigate to public_html
echo    - Upload and extract the ZIP file
echo.
echo 2. SETUP DATABASE
echo    - Create MySQL database in cPanel
echo    - Create database user and grant all privileges
echo    - Import files from /database/migrations/
echo    - Note: database name, username, password
echo.
echo 3. CONFIGURE BACKEND
echo    - Copy backend/.env.example to backend/.env
echo    - Edit backend/.env:
echo      * Set database credentials
echo      * Generate JWT_SECRET: 
echo        node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
echo      * Set your domain URLs
echo.
echo 4. SETUP NODE.JS APPLICATION
echo    - In cPanel, go to "Setup Node.js App"
echo    - Click "Create Application"
echo    - Application root: /public_html/backend
echo    - Application URL: /api or api.yourdomain.com
echo    - Application startup file: server.js
echo    - Node.js version: 18.x or higher
echo    - Click "Create"
echo.
echo 5. INSTALL BACKEND DEPENDENCIES
echo    - In Node.js App interface, click "Run NPM Install"
echo    - Or via SSH: cd ~/public_html/backend ^&^& npm install --production
echo.
echo 6. CONFIGURE FRONTEND
echo    - Copy frontend/.env.example to frontend/.env.local
echo    - Edit frontend/.env.local:
echo      * Set NEXT_PUBLIC_API_URL to your API endpoint
echo.
echo 7. BUILD FRONTEND
echo    - Via SSH: cd ~/public_html/frontend
echo    - Run: npm install
echo    - Run: npm run build
echo    - Or use cPanel Terminal
echo.
echo 8. START BACKEND
echo    - In cPanel Node.js App interface, click "Start"
echo    - Or via SSH: cd ~/public_html/backend ^&^& node server.js
echo.
echo 9. CONFIGURE DOMAIN
echo    - Point your domain to /public_html/frontend
echo    - Or set up subdomain for frontend
echo    - Ensure .htaccess is working
echo.
echo 10. TEST DEPLOYMENT
echo     - Visit: https://yourdomain.com/api/health
echo     - Should return: {"success": true, "message": "Server is running"}
echo     - Visit: https://yourdomain.com
echo     - Should load the application
echo.
echo ========================================
echo SECURITY CHECKLIST
echo ========================================
echo.
echo [ ] Strong JWT_SECRET set (32+ characters)
echo [ ] Database credentials secured
echo [ ] HTTPS/SSL certificate installed
echo [ ] .env file permissions set to 600
echo [ ] node_modules excluded from public access
echo [ ] Error messages don't expose sensitive info
echo [ ] Rate limiting configured
echo [ ] CORS properly configured
echo.
echo ========================================
echo TROUBLESHOOTING
echo ========================================
echo.
echo Backend not starting:
echo   - Check backend/.env file exists and is configured
echo   - Check Node.js app logs in cPanel
echo   - Verify database connection
echo   - Check port 5000 is available
echo.
echo Frontend not loading:
echo   - Check if build completed successfully
echo   - Verify .env.local has correct API URL
echo   - Check .htaccess is in place
echo   - Clear browser cache
echo.
echo API errors:
echo   - Test: curl https://yourdomain.com/api/health
echo   - Check backend logs
echo   - Verify database is accessible
echo   - Check firewall rules
echo.
echo ========================================
echo DOCUMENTATION
echo ========================================
echo.
echo Read these files for more information:
echo   - CPANEL_DEPLOYMENT_GUIDE.md
echo   - SECURITY_QUICK_REFERENCE.md
echo   - SECURITY_FIXES_APPLIED.md
echo.
echo ========================================
) > cpanel_deploy\INSTALLATION_GUIDE.txt

echo.
echo Step 9: Creating ZIP package...
echo This may take a moment...
powershell -command "Compress-Archive -Path cpanel_deploy\* -DestinationPath sera_cpanel_package.zip -Force"

echo.
echo ========================================
echo Package Created Successfully!
echo ========================================
echo.
echo File: sera_cpanel_package.zip
echo Size: 
powershell -command "(Get-Item sera_cpanel_package.zip).Length / 1MB | ForEach-Object { '{0:N2} MB' -f $_ }"
echo.
echo WHAT'S INCLUDED:
echo   - Backend source code (Node.js)
echo   - Frontend source code (Next.js)
echo   - Database migrations
echo   - Configuration templates
echo   - Documentation
echo   - .htaccess file
echo.
echo NEXT STEPS:
echo 1. Upload sera_cpanel_package.zip to cPanel
echo 2. Extract in public_html
echo 3. Follow INSTALLATION_GUIDE.txt
echo 4. Read CPANEL_DEPLOYMENT_GUIDE.md
echo.
echo IMPORTANT NOTES:
echo - You'll need to build the frontend on the server
echo - Set strong JWT_SECRET (32+ characters)
echo - Configure database credentials
echo - Enable HTTPS/SSL
echo - Install dependencies on server
echo.
echo Ready to upload to cPanel!
echo.
pause
