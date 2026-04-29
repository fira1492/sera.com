@echo off
echo ========================================
echo Building Sera for cPanel Deployment
echo ========================================
echo.

echo Step 1: Preparing Frontend for Build...
cd client

echo Installing dependencies...
call npm install

echo.
echo Temporarily disabling middleware for static export...
if exist middleware.js (
    ren middleware.js middleware.js.backup
    echo Middleware backed up
)

echo.
echo Building production bundle...
set NODE_ENV=production
call npm run build

echo.
echo Restoring middleware...
if exist middleware.js.backup (
    ren middleware.js.backup middleware.js
    echo Middleware restored
)

cd ..

echo.
echo Step 2: Preparing deployment package...
if exist cpanel_deploy rmdir /s /q cpanel_deploy
mkdir cpanel_deploy

echo.
echo Step 3: Copying backend files...
xcopy /E /I /Y deploy_package\backend cpanel_deploy\backend
if exist cpanel_deploy\backend\.env del cpanel_deploy\backend\.env

echo.
echo Step 4: Copying frontend build...
if exist client\.next\static (
    xcopy /E /I /Y client\.next\static cpanel_deploy\public\_next\static
    xcopy /E /I /Y client\public cpanel_deploy\public
    echo Frontend static files copied
) else (
    echo WARNING: Build folder not found, copying source instead
    xcopy /E /I /Y client cpanel_deploy\frontend_source
)

echo.
echo Step 5: Copying database migrations...
if exist deploy_package\database (
    xcopy /E /I /Y deploy_package\database cpanel_deploy\database
)

echo.
echo Step 6: Copying configuration files...
if exist deploy_package\.htaccess.template (
    copy deploy_package\.htaccess.template cpanel_deploy\.htaccess
)
copy CPANEL_DEPLOYMENT_GUIDE.md cpanel_deploy\ 2>nul
copy SECURITY_QUICK_REFERENCE.md cpanel_deploy\ 2>nul
copy SECURITY_FIXES_APPLIED.md cpanel_deploy\ 2>nul
copy run_public_shop_migration.js cpanel_deploy\ 2>nul

echo.
echo Step 7: Creating .env.example for production...
(
echo # Production Environment Variables
echo # Copy this to .env and fill in your values
echo.
echo # Server Configuration
echo PORT=5000
echo NODE_ENV=production
echo.
echo # Database Configuration
echo DB_HOST=localhost
echo DB_USER=your_cpanel_db_user
echo DB_PASSWORD=your_db_password
echo DB_NAME=your_db_name
echo DB_PORT=3306
echo.
echo # JWT Configuration - GENERATE A STRONG SECRET!
echo # Run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
echo JWT_SECRET=CHANGE_THIS_TO_A_STRONG_RANDOM_STRING_32_CHARS_MINIMUM
echo JWT_EXPIRE=7d
echo.
echo # Frontend URL
echo CLIENT_URL=https://yourdomain.com
echo SERVER_URL=https://yourdomain.com
echo.
echo # Payment Configuration
echo CHAPA_SECRET_KEY=your_chapa_secret_key
echo.
echo # Telegram Bot (Optional)
echo TELEGRAM_BOT_TOKEN=your_telegram_bot_token
echo ENABLE_TELEGRAM_POLLING=false
) > cpanel_deploy\backend\.env.production

echo.
echo Step 8: Creating deployment README...
(
echo ========================================
echo Sera Inventory - cPanel Deployment Package
echo ========================================
echo.
echo CONTENTS:
echo   /backend          - Node.js API server
echo   /database         - SQL migration files
echo   /public           - Frontend static files
echo   .htaccess         - Apache configuration
echo   .env.production   - Environment template
echo.
echo DEPLOYMENT STEPS:
echo.
echo 1. UPLOAD TO CPANEL
echo    - Upload this entire folder to cPanel File Manager
echo    - Extract in public_html or subdomain folder
echo.
echo 2. SETUP DATABASE
echo    - Create MySQL database in cPanel
echo    - Import database/migrations/*.sql files
echo    - Note database name, user, and password
echo.
echo 3. CONFIGURE BACKEND
echo    - Copy backend/.env.production to backend/.env
echo    - Edit backend/.env with your database credentials
echo    - Generate strong JWT_SECRET:
echo      node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
echo.
echo 4. SETUP NODE.JS APP
echo    - Go to cPanel "Setup Node.js App"
echo    - Application root: /public_html/backend
echo    - Application URL: api.yourdomain.com or /api
echo    - Application startup file: server.js
echo    - Node.js version: 18.x or higher
echo    - Click "Create"
echo.
echo 5. INSTALL DEPENDENCIES
echo    - In Node.js App interface, click "Run NPM Install"
echo    - Or via SSH: cd backend ^&^& npm install --production
echo.
echo 6. CONFIGURE FRONTEND
echo    - Frontend files are in /public folder
echo    - Update API URL if needed
echo    - Point domain to /public folder
echo.
echo 7. START APPLICATION
echo    - Start Node.js app in cPanel
echo    - Visit your domain to test
echo.
echo SECURITY CHECKLIST:
echo   [_] Strong JWT_SECRET set (32+ characters)
echo   [_] Database credentials secured
echo   [_] HTTPS/SSL enabled
echo   [_] .env file permissions set to 600
echo   [_] Firewall rules configured
echo.
echo DOCUMENTATION:
echo   - CPANEL_DEPLOYMENT_GUIDE.md - Detailed setup guide
echo   - SECURITY_QUICK_REFERENCE.md - Security best practices
echo   - SECURITY_FIXES_APPLIED.md - Security improvements
echo.
echo SUPPORT:
echo   - Check server logs in cPanel for errors
echo   - Test API: https://yourdomain.com/api/health
echo   - Review documentation files for troubleshooting
echo.
echo ========================================
) > cpanel_deploy\DEPLOY_README.txt

echo.
echo Step 9: Creating ZIP file...
echo This may take a moment...
powershell -command "Compress-Archive -Path cpanel_deploy\* -DestinationPath sera_cpanel_deploy.zip -Force"

echo.
echo ========================================
echo Build Complete!
echo ========================================
echo.
echo Package created: sera_cpanel_deploy.zip
echo Size: 
powershell -command "(Get-Item sera_cpanel_deploy.zip).Length / 1MB | ForEach-Object { '{0:N2} MB' -f $_ }"
echo.
echo NEXT STEPS:
echo 1. Upload sera_cpanel_deploy.zip to cPanel File Manager
echo 2. Extract in public_html
echo 3. Follow DEPLOY_README.txt instructions
echo 4. Read CPANEL_DEPLOYMENT_GUIDE.md for details
echo.
echo IMPORTANT:
echo - Set strong JWT_SECRET in backend/.env
echo - Configure database credentials
echo - Enable HTTPS/SSL
echo - Test API endpoint: /api/health
echo.
pause
