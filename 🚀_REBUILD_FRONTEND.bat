@echo off
echo ========================================
echo REBUILD FRONTEND FOR DEPLOYMENT
echo ========================================
echo.

cd client

echo [1/3] Installing dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: npm install failed!
    pause
    exit /b 1
)

echo.
echo [2/3] Building static export...
call npm run build
if errorlevel 1 (
    echo ERROR: Build failed!
    pause
    exit /b 1
)

echo.
echo [3/3] Build complete!
echo.
echo ========================================
echo NEXT STEPS:
echo ========================================
echo 1. Go to cPanel File Manager
echo 2. Navigate to public_html
echo 3. Delete all existing files
echo 4. Upload contents of client/out/ folder
echo 5. Extract files
echo 6. Restart Node.js app in cPanel
echo ========================================
echo.
echo Build output is in: client/out/
echo.

pause
