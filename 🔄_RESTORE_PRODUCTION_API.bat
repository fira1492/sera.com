@echo off
color 0A
title Restore Production API URL

echo ========================================
echo   RESTORE PRODUCTION API URL
echo ========================================
echo.
echo This will restore the search page to use
echo the production API URL.
echo.
pause

echo.
echo Restoring production API URL...

if exist client\app\search\page.js.production (
    move /Y client\app\search\page.js.production client\app\search\page.js
    echo ✅ Production API URL restored!
) else (
    echo ⚠️  Backup file not found. Manually updating...
    powershell -Command "(Get-Content client\app\search\page.js) -replace 'http://localhost:5000/api', 'https://sera-inventory.com/api' | Set-Content client\app\search\page.js"
    echo ✅ Updated to production URL!
)

echo.
echo ========================================
echo   NEXT STEPS
echo ========================================
echo.
echo Now deploy to production:
echo.
echo 1. Run: BUILD_AND_PACKAGE.bat
echo 2. Upload sera_deployment.zip to cPanel
echo 3. Extract in public_html/
echo 4. Restart Node.js app
echo 5. Test: https://sera-inventory.com/search
echo.
pause
