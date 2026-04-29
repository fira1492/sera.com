@echo off
echo ========================================
echo Applying Search Page Fix
echo ========================================
echo.

echo The search page has been updated to use:
echo https://sera-inventory.com/api
echo.
echo This fix is already applied in the code.
echo Now we just need to restart the frontend.
echo.
pause

echo.
echo Step 1: Stopping any running frontend...
taskkill /F /IM node.exe /FI "WINDOWTITLE eq *npm*" 2>nul
timeout /t 2 > nul

echo.
echo Step 2: Clearing Next.js cache...
cd client
if exist .next (
    echo Deleting .next folder...
    rmdir /s /q .next
    echo ✅ Cache cleared
) else (
    echo ✅ No cache found
)

echo.
echo Step 3: Starting frontend server...
echo.
echo Frontend will start at: http://localhost:3000
echo API configured to: https://sera-inventory.com/api
echo.
echo The search page will now use the correct URL!
echo.

start "Sera Frontend - Fixed" cmd /k "npm run dev"

cd ..

echo.
echo ========================================
echo Server Starting!
echo ========================================
echo.
echo A new window has opened with the frontend server.
echo.
echo NEXT STEPS:
echo 1. Wait for "Ready" message in the new window
echo 2. Open browser: http://localhost:3000/search
echo 3. Check Network tab - should see sera-inventory.com
echo 4. Test search functionality
echo.
echo If still showing localhost:1000:
echo - Clear browser cache (Ctrl+Shift+Delete)
echo - Use incognito mode (Ctrl+Shift+N)
echo - Hard refresh (Ctrl+F5)
echo.
pause
