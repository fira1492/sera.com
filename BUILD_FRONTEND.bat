@echo off
echo ========================================
echo Building Frontend for Production
echo ========================================
echo.

cd client

echo Step 1: Installing dependencies...
call npm install

echo.
echo Step 2: Backing up middleware (conflicts with static export)...
if exist middleware.js (
    ren middleware.js middleware.js.backup
    echo Middleware temporarily disabled
)

echo.
echo Step 3: Setting production environment...
set NODE_ENV=production
set NEXT_PUBLIC_API_URL=https://sera-inventory.com/api

echo.
echo Step 4: Building Next.js application...
call npm run build

echo.
echo Step 5: Restoring middleware...
if exist middleware.js.backup (
    ren middleware.js.backup middleware.js
    echo Middleware restored
)

echo.
echo ========================================
echo Build Complete!
echo ========================================
echo.
if exist out (
    echo Static files created in: client\out\
    echo.
    echo Contents:
    dir out /b
    echo.
    echo File count:
    dir out /s /-c | find "File(s)"
) else (
    echo WARNING: out folder not found!
    echo Build may have failed. Check errors above.
)

echo.
echo These files are ready for cPanel deployment!
echo.
pause

cd ..
