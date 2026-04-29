@echo off
echo ========================================
echo DEPLOY ENHANCED SEARCH PAGE
echo ========================================
echo.

cd client\app\search

echo [1/3] Backing up current page...
if exist page.js (
    copy page.js page_BACKUP.js
    echo Backup created: page_BACKUP.js
)

echo.
echo [2/3] Replacing with new enhanced page...
if exist page_NEW.js (
    del page.js
    ren page_NEW.js page.js
    echo New page activated!
) else (
    echo ERROR: page_NEW.js not found!
    pause
    exit /b 1
)

echo.
echo [3/3] Building frontend...
cd ..\..
call npm run build

echo.
echo ========================================
echo BUILD COMPLETE!
echo ========================================
echo.
echo Next steps:
echo 1. Upload client/out/ to public_html in cPanel
echo 2. Upload backend files:
echo    - publicController.js to ~/backend/controllers/
echo    - publicRoutes.js to ~/backend/routes/
echo 3. Restart backend in cPanel
echo.
echo Then the "View Shop" button will appear!
echo ========================================
echo.

pause
