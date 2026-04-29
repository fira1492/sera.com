@echo off
cls
echo ========================================
echo   SERA INVENTORY - MASTER FIX SCRIPT
echo ========================================
echo.
echo This will fix ALL localhost issues and restart clean
echo.
echo What this script does:
echo 1. Replace ALL localhost with sera-inventory.com
echo 2. Clear ALL cache and build files
echo 3. Set correct API configuration
echo 4. Restart frontend server
echo.
echo ========================================
pause

echo.
echo Step 1: Replacing localhost references...
call REPLACE_ALL_LOCALHOST.bat

echo.
echo Step 2: Complete reset and restart...
call COMPLETE_RESET.bat

echo.
echo ========================================
echo MASTER FIX COMPLETE!
echo ========================================
echo.
echo Configuration applied:
echo   Frontend: http://localhost:3000
echo   Backend:  https://sera-inventory.com/api
echo.
echo IMPORTANT:
echo 1. Frontend server is starting in new window
echo 2. Open browser in INCOGNITO mode
echo 3. Go to: http://localhost:3000
echo 4. Test search and login
echo.
echo If still having issues:
echo 1. Clear ALL browser data
echo 2. Try different browser
echo 3. Run: VERIFY_CONFIGURATION.bat
echo.
echo ========================================
echo Ready to test!
echo ========================================
pause