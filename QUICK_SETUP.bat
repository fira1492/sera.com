@echo off
echo ========================================
echo Sera Inventory - Quick Setup
echo ========================================
echo.

REM Check if backend .env exists
if not exist "deploy_package\backend\.env" (
    echo Step 1: Creating backend .env file...
    copy "deploy_package\backend\.env.example" "deploy_package\backend\.env"
    echo.
    echo ⚠️  IMPORTANT: Edit deploy_package\backend\.env file and set:
    echo    - DB_PASSWORD (your MySQL password)
    echo    - JWT_SECRET (generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"^)
    echo.
    echo Press any key after you've edited the .env file...
    pause > nul
) else (
    echo ✅ Backend .env file already exists
)

echo.
REM Check if frontend .env.local exists
if not exist "client\.env.local" (
    echo Step 2: Creating frontend .env.local file...
    echo NEXT_PUBLIC_API_URL=http://localhost:5000/api > "client\.env.local"
    echo ✅ Frontend .env.local created
) else (
    echo ✅ Frontend .env.local already exists
)

echo.
echo Step 3: Installing backend dependencies...
cd deploy_package\backend
call npm install
cd ..\..

echo.
echo Step 4: Installing frontend dependencies...
cd client
call npm install
cd ..

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Make sure MySQL is running
echo 2. Create database: CREATE DATABASE sera_inventory;
echo 3. Double-click START_BOTH_SERVERS.bat to start
echo.
echo Or start servers manually:
echo   Backend:  cd deploy_package\backend ^&^& node server.js
echo   Frontend: cd client ^&^& npm run dev
echo.
pause
