@echo off
echo ========================================
echo COMPLETE FRONTEND RESET
echo ========================================
echo.
echo This will:
echo 1. Stop all Node.js processes
echo 2. Delete all cache and build files
echo 3. Reinstall dependencies
echo 4. Set correct API URL
echo 5. Restart with clean state
echo.
pause

echo.
echo Step 1: Stopping all Node.js processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 > nul

echo.
echo Step 2: Deleting cache and build files...
cd client
if exist .next rmdir /s /q .next
if exist out rmdir /s /q out
if exist node_modules rmdir /s /q node_modules
if exist .next.cache rmdir /s /q .next.cache

echo.
echo Step 3: Setting correct API URL...
(
echo # Frontend Environment Variables
echo # Backend API URL - Production Server
echo NEXT_PUBLIC_API_URL=https://sera-inventory.com/api
) > .env.local

echo.
echo Step 4: Verifying next.config.js...
echo Current configuration:
type next.config.js | findstr "NEXT_PUBLIC_API_URL"

echo.
echo Step 5: Reinstalling dependencies...
call npm install

echo.
echo Step 6: Starting development server...
echo.
echo ========================================
echo IMPORTANT INFORMATION:
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  https://sera-inventory.com/api
echo.
echo After server starts:
echo 1. Open browser in INCOGNITO mode
echo 2. Go to: http://localhost:3000
echo 3. Clear browser cache (Ctrl+Shift+Delete)
echo 4. Hard refresh (Ctrl+F5)
echo.
echo Press Ctrl+C to stop the server
echo.
echo ========================================

start "Sera Frontend - Clean Start" cmd /k "npm run dev"

cd ..

echo.
echo Server starting in new window...
echo.
echo NEXT STEPS:
echo 1. Wait for "Ready" message in the new window
echo 2. Open browser in INCOGNITO mode
echo 3. Visit: http://localhost:3000
echo 4. Test search and login
echo.
echo If still showing localhost:1000:
echo - Clear ALL browser data
echo - Use different browser
echo - Check browser console for actual API URL
echo.
pause
