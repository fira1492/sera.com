@echo off
color 0E
title Test Public Search Locally

echo ========================================
echo   TEST PUBLIC SEARCH LOCALLY
echo ========================================
echo.
echo This will start your backend locally so you can
echo test the search feature before deploying.
echo.
pause

echo.
echo ========================================
echo STEP 1: Starting Backend Server
echo ========================================
echo.

start cmd /k "cd /d %CD% && 🚀_START_LOCAL_BACKEND.bat"

echo.
echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo.
echo ========================================
echo STEP 2: Update Frontend to Use Local API
echo ========================================
echo.

cd ..\..

echo Temporarily updating search page to use localhost...

powershell -Command "(Get-Content client\app\search\page.js) -replace 'https://sera-inventory.com/api', 'http://localhost:5000/api' | Set-Content client\app\search\page.js.local"
move /Y client\app\search\page.js client\app\search\page.js.production
move /Y client\app\search\page.js.local client\app\search\page.js

echo.
echo ========================================
echo STEP 3: Starting Frontend
echo ========================================
echo.

cd client

echo Starting Next.js dev server...
echo.
echo Frontend will be at: http://localhost:3000
echo Search page: http://localhost:3000/search
echo.

start cmd /k "npm run dev"

echo.
echo ========================================
echo   TESTING INSTRUCTIONS
echo ========================================
echo.
echo 1. Wait for both servers to start
echo 2. Open browser: http://localhost:3000/search
echo 3. Try searching for products
echo 4. Click "Browse All Shops"
echo 5. Test all features
echo.
echo If everything works locally:
echo   - Run: RESTORE_PRODUCTION_API.bat
echo   - Then deploy to production
echo.
echo ========================================
pause
