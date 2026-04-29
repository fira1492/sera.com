@echo off
color 0A
echo ========================================
echo   PRODUCTION BACKEND TEST
echo   Testing: sera-inventory.com/api
echo ========================================
echo.

echo [1/5] Testing Health Check...
echo URL: https://sera-inventory.com/api/health
curl -s -w "\nHTTP Status: %%{http_code}\n" https://sera-inventory.com/api/health
echo.
echo ----------------------------------------
echo.

echo [2/5] Testing Public Categories...
echo URL: https://sera-inventory.com/api/public/categories
curl -s -w "\nHTTP Status: %%{http_code}\n" https://sera-inventory.com/api/public/categories
echo.
echo ----------------------------------------
echo.

echo [3/5] Testing Public Cities...
echo URL: https://sera-inventory.com/api/public/cities
curl -s -w "\nHTTP Status: %%{http_code}\n" https://sera-inventory.com/api/public/cities
echo.
echo ----------------------------------------
echo.

echo [4/5] Testing Public Shops...
echo URL: https://sera-inventory.com/api/public/shops
curl -s -w "\nHTTP Status: %%{http_code}\n" https://sera-inventory.com/api/public/shops
echo.
echo ----------------------------------------
echo.

echo [5/5] Testing Public Search...
echo URL: https://sera-inventory.com/api/public/search?query=test
curl -s -w "\nHTTP Status: %%{http_code}\n" "https://sera-inventory.com/api/public/search?query=test"
echo.
echo ========================================
echo.

echo RESULTS ANALYSIS:
echo.
echo If you see "HTTP Status: 200" - Endpoint is working!
echo If you see "HTTP Status: 404" - Endpoint not found (not deployed)
echo If you see "HTTP Status: 500" - Server error (check logs)
echo If you see connection errors - Backend server not running
echo.
echo ========================================
echo WHAT TO DO NEXT:
echo ========================================
echo.
echo IF ALL SHOW 404:
echo   ^> Public routes not deployed on production
echo   ^> Follow: 🎯_COMPLETE_FIX_GUIDE.md
echo   ^> Run: BUILD_AND_PACKAGE.bat
echo   ^> Upload and deploy to cPanel
echo.
echo IF HEALTH CHECK WORKS BUT PUBLIC ROUTES 404:
echo   ^> Backend is running but missing public routes
echo   ^> Upload publicRoutes.js and publicController.js
echo   ^> Restart Node.js app in cPanel
echo.
echo IF ALL SHOW 500:
echo   ^> Database migration not run
echo   ^> Run migration SQL in phpMyAdmin
echo   ^> Check cPanel Node.js app logs
echo.
echo IF CONNECTION ERRORS:
echo   ^> Backend server not running
echo   ^> Check cPanel Setup Node.js App
echo   ^> Start/Restart the application
echo.
echo ========================================
pause
