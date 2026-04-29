@echo off
echo ========================================
echo Configuration Verification
echo ========================================
echo.

echo Checking all configuration files...
echo.

echo ========================================
echo 1. CLIENT CONFIGURATION
echo ========================================
echo.
echo File: client/.env.local
if exist client\.env.local (
    type client\.env.local
    echo.
) else (
    echo ❌ File not found!
)

echo ========================================
echo 2. NEXT.JS CONFIGURATION
echo ========================================
echo.
echo File: client/next.config.js (API URL line)
findstr "NEXT_PUBLIC_API_URL" client\next.config.js

echo.
echo ========================================
echo 3. SEARCHING FOR LOCALHOST REFERENCES
echo ========================================
echo.

echo Checking client files...
findstr /r /s "localhost:.*[0-9]" client\app\*.* client\lib\*.* client\components\*.* 2>nul
if %errorlevel% neq 0 echo ✅ No localhost found in client files

echo.
echo Checking server test files...
findstr /r /s "localhost:.*[0-9]" server\*.* 2>nul
if %errorlevel% neq 0 echo ✅ No localhost found in server files

echo.
echo ========================================
echo 4. TESTING BACKEND CONNECTION
echo ========================================
echo.

echo Testing backend health endpoint...
curl -s https://sera-inventory.com/api/health
echo.

echo.
echo Testing public categories endpoint...
curl -s https://sera-inventory.com/api/public/categories
echo.

echo.
echo ========================================
echo 5. BROWSER CACHE CHECK
echo ========================================
echo.
echo To verify frontend is using correct URL:
echo.
echo 1. Open browser DevTools (F12)
echo 2. Go to Application tab
echo 3. Clear Storage ^> Clear site data
echo 4. Go to Network tab
echo 5. Visit http://localhost:3000
echo 6. Check API calls go to sera-inventory.com
echo.

echo ========================================
echo 6. RECOMMENDED ACTIONS
echo ========================================
echo.

if exist client\.next (
    echo ⚠️  Found .next cache folder
    echo    Run: COMPLETE_RESET.bat to clear cache
) else (
    echo ✅ No .next cache found
)

echo.
echo If still seeing localhost:1000 errors:
echo 1. Run: COMPLETE_RESET.bat
echo 2. Open browser in incognito mode
echo 3. Clear all browser data
echo 4. Try different browser
echo.

echo ========================================
echo CONFIGURATION SUMMARY
echo ========================================
echo.
echo Expected configuration:
echo   Frontend: http://localhost:3000
echo   Backend:  https://sera-inventory.com/api
echo.
echo API calls should go to:
echo   ✅ https://sera-inventory.com/api/health
echo   ✅ https://sera-inventory.com/api/public/categories
echo   ✅ https://sera-inventory.com/api/auth/login
echo.
echo Should NOT see:
echo   ❌ localhost:1000
echo   ❌ localhost:5000
echo.
pause