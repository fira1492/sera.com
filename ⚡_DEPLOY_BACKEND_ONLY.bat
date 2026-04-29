@echo off
color 0B
title Deploy Backend Files Only

echo ========================================
echo   DEPLOY BACKEND FILES ONLY
echo ========================================
echo.
echo This creates a minimal package with just
echo the backend files you need to upload.
echo.
pause

echo.
echo Creating backend deployment package...

if exist backend_deploy rmdir /s /q backend_deploy
mkdir backend_deploy
mkdir backend_deploy\routes
mkdir backend_deploy\controllers

echo.
echo Copying required files...

copy deploy_package\backend\routes\publicRoutes.js backend_deploy\routes\
copy deploy_package\backend\controllers\publicController.js backend_deploy\controllers\
copy deploy_package\backend\server.js backend_deploy\
copy run_public_shop_migration.js backend_deploy\

echo.
echo Creating deployment instructions...

(
echo ========================================
echo BACKEND DEPLOYMENT - PUBLIC ROUTES
echo ========================================
echo.
echo FILES TO UPLOAD:
echo   routes/publicRoutes.js
echo   controllers/publicController.js
echo   server.js (replace existing)
echo   run_public_shop_migration.js
echo.
echo ========================================
echo DEPLOYMENT STEPS:
echo ========================================
echo.
echo 1. LOGIN TO CPANEL
echo    - Go to File Manager
echo.
echo 2. UPLOAD FILES
echo    - Navigate to: public_html/backend/
echo    - Upload routes/publicRoutes.js to routes/
echo    - Upload controllers/publicController.js to controllers/
echo    - Upload server.js (replace existing)
echo    - Upload run_public_shop_migration.js to backend/
echo.
echo 3. RUN DATABASE MIGRATION
echo    Option A - SSH:
echo      cd ~/public_html/backend
echo      node run_public_shop_migration.js
echo.
echo    Option B - phpMyAdmin:
echo      ALTER TABLE shops ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT FALSE;
echo      ALTER TABLE shops ADD COLUMN IF NOT EXISTS address VARCHAR(255);
echo      ALTER TABLE shops ADD COLUMN IF NOT EXISTS city VARCHAR(100);
echo      ALTER TABLE shops ADD COLUMN IF NOT EXISTS phone VARCHAR(20);
echo      ALTER TABLE shops ADD COLUMN IF NOT EXISTS latitude DECIMAL(10, 8);
echo      ALTER TABLE shops ADD COLUMN IF NOT EXISTS longitude DECIMAL(11, 8);
echo      ALTER TABLE shops ADD COLUMN IF NOT EXISTS opening_hours TEXT;
echo.
echo 4. RESTART NODE.JS APP
echo    - cPanel ^> Setup Node.js App
echo    - Click "Restart"
echo    - Wait 10-15 seconds
echo.
echo 5. TEST ENDPOINTS
echo    Open browser and test:
echo    https://sera-inventory.com/api/health
echo    https://sera-inventory.com/api/public/categories
echo    https://sera-inventory.com/api/public/cities
echo    https://sera-inventory.com/api/public/shops
echo.
echo    All should return JSON (not 404)
echo.
echo 6. ENABLE PUBLIC ACCESS
echo    - Login to your app
echo    - Settings ^> Shop Settings
echo    - Enable "Make shop public"
echo    - Fill in address, city, phone
echo    - Save
echo.
echo 7. TEST SEARCH PAGE
echo    - Clear browser cache
echo    - Go to: https://sera-inventory.com/search
echo    - Try searching
echo    - Click "Browse All Shops"
echo    - Should work!
echo.
echo ========================================
) > backend_deploy\DEPLOYMENT_INSTRUCTIONS.txt

echo.
echo Creating ZIP package...
powershell -command "Compress-Archive -Path backend_deploy\* -DestinationPath backend_only_deploy.zip -Force"

echo.
echo ========================================
echo   SUCCESS!
echo ========================================
echo.
echo Package created: backend_only_deploy.zip
echo.
echo This contains ONLY the backend files you need:
echo   ✅ publicRoutes.js
echo   ✅ publicController.js
echo   ✅ server.js
echo   ✅ run_public_shop_migration.js
echo   ✅ DEPLOYMENT_INSTRUCTIONS.txt
echo.
echo ========================================
echo   NEXT STEPS:
echo ========================================
echo.
echo 1. Upload backend_only_deploy.zip to cPanel
echo 2. Extract and follow DEPLOYMENT_INSTRUCTIONS.txt
echo 3. Restart Node.js app
echo 4. Test endpoints
echo 5. Done!
echo.
pause
