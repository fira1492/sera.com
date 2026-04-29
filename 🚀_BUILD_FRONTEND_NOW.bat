@echo off
echo ================================================================================
echo                    BUILDING FRONTEND FOR DEPLOYMENT
echo ================================================================================
echo.
echo This will rebuild the frontend with the latest changes.
echo.
pause

cd client

echo.
echo [1/3] Cleaning old build...
if exist out rmdir /s /q out
echo ✓ Old build removed
echo.

echo [2/3] Building frontend...
echo This may take 1-2 minutes...
call npm run build

if errorlevel 1 (
    echo.
    echo ❌ BUILD FAILED!
    echo.
    echo Check the error messages above.
    echo Common issues:
    echo   - Node modules not installed (run: npm install)
    echo   - Syntax errors in code
    echo   - Missing dependencies
    echo.
    pause
    exit /b 1
)

echo.
echo ✓ Build completed successfully!
echo.

echo [3/3] Verifying build...
if exist out (
    echo ✓ Build folder created: client\out\
    echo.
    dir out /b
    echo.
) else (
    echo ❌ Build folder not found!
    pause
    exit /b 1
)

echo ================================================================================
echo                         BUILD COMPLETE!
echo ================================================================================
echo.
echo NEXT STEPS:
echo.
echo 1. Open cPanel File Manager
echo 2. Navigate to public_html/
echo 3. DELETE all files in public_html/
echo 4. Upload ALL contents from: client\out\
echo    (Upload the CONTENTS, not the folder itself)
echo 5. Clear browser cache or use Incognito mode
echo 6. Test: https://sera-inventory.com/search
echo.
echo The "View Shop & More Products" button should now appear!
echo.
echo ================================================================================
pause
