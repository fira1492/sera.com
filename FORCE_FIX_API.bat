@echo off
echo ========================================
echo FORCE FIX API URL - Complete Reset
echo ========================================
echo.
echo This will:
echo 1. Stop all Node processes
echo 2. Delete ALL cache and build files
echo 3. Update configuration
echo 4. Start fresh server
echo.
echo Press any key to continue...
pause > nul

cd client

echo.
echo Step 1: Stopping all Node processes...
taskkill /F /IM node.exe 2>nul
timeout /t 3 > nul

echo.
echo Step 2: Deleting ALL cache and build files...
if exist .next (
    echo Deleting .next folder...
    rmdir /s /q .next
    echo ✅ .next deleted
)
if exist out (
    echo Deleting out folder (contains old localhost URLs)...
    rmdir /s /q out
    echo ✅ out deleted
)
if exist node_modules\.cache (
    echo Deleting node_modules cache...
    rmdir /s /q node_modules\.cache
    echo ✅ cache deleted
)

echo.
echo Step 3: Updating .env.local to production URL...
(
echo # Frontend Environment Variables
echo # Backend API URL - Production Server
echo NEXT_PUBLIC_API_URL=https://sera-inventory.com/api
) > .env.local

echo.
echo ✅ Updated .env.local:
type .env.local

echo.
echo ========================================
echo Configuration Complete!
echo ========================================
echo.
echo   Frontend: http://localhost:3000
echo   Backend:  https://sera-inventory.com/api
echo.
echo IMPORTANT STEPS:
echo 1. Close ALL browser tabs with localhost:3000
echo 2. Clear browser cache:
echo    - Press Ctrl+Shift+Delete
echo    - Select "Cached images and files"
echo    - Click "Clear data"
echo 3. Or use Incognito/Private window
echo.
echo Press any key to start the server...
pause > nul

echo.
echo Starting fresh server...
echo.
npm run dev

cd ..

