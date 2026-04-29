@echo off
color 0B
title Deploy Public Search Feature

echo ========================================
echo   DEPLOY PUBLIC SEARCH FEATURE
echo ========================================
echo.
echo This will prepare your deployment package
echo for the public search feature.
echo.
echo What this script does:
echo 1. Tests current production backend
echo 2. Builds frontend static files
echo 3. Creates deployment package
echo 4. Shows deployment instructions
echo.
pause

echo.
echo ========================================
echo STEP 1: Testing Production Backend
echo ========================================
echo.

call TEST_PRODUCTION_BACKEND.bat

echo.
echo ========================================
echo STEP 2: Building Frontend
echo ========================================
echo.

cd client
echo Building Next.js static export...
call npm run build

if errorlevel 1 (
    echo.
    echo ❌ Frontend build failed!
    echo Check the errors above and fix them.
    pause
    exit /b 1
)

echo ✅ Frontend built successfully!
cd ..

echo.
echo ========================================
echo STEP 3: Creating Deployment Package
echo ========================================
echo.

call BUILD_AND_PACKAGE.bat

echo.
echo ========================================
echo STEP 4: Deployment Instructions
echo ========================================
echo.
echo ✅ Deployment package created: sera_deployment.zip
echo.
echo NEXT STEPS:
echo.
echo 1. Upload sera_deployment.zip to cPanel
echo    - Login to cPanel
echo    - Go to File Manager
echo    - Navigate to public_html/
echo    - Upload sera_deployment.zip
echo    - Extract the zip file
echo.
echo 2. Run Database Migration
echo    - SSH: cd ~/public_html/backend ^&^& node run_public_shop_migration.js
echo    - OR use phpMyAdmin to run the SQL migration
echo.
echo 3. Restart Node.js App
echo    - Go to cPanel ^> Setup Node.js App
echo    - Click Restart button
echo    - Wait 10-15 seconds
echo.
echo 4. Enable Public Access
echo    - Login to your app
echo    - Go to Settings ^> Shop Settings
echo    - Enable "Make shop public"
echo    - Fill in address, city, phone
echo    - Save
echo.
echo 5. Test Search Page
echo    - Clear browser cache (Ctrl+Shift+Delete)
echo    - Go to: http://localhost:3000/search
echo    - Try searching for products
echo.
echo ========================================
echo DOCUMENTATION:
echo ========================================
echo.
echo 📖 Read: 🎯_COMPLETE_FIX_GUIDE.md
echo 📋 Follow: ✅_DEPLOYMENT_CHECKLIST.md
echo.
echo ========================================
pause
