@echo off
color 0A
title Start Local Backend

echo ========================================
echo   START LOCAL BACKEND SERVER
echo ========================================
echo.
echo This will start the backend server locally
echo for testing the public search feature.
echo.

cd deploy_package\backend

echo Checking .env file...
if not exist .env (
    echo ❌ .env file not found!
    echo Creating .env file...
    
    echo # Local Development Environment > .env
    echo PORT=5000 >> .env
    echo NODE_ENV=development >> .env
    echo. >> .env
    echo # Database >> .env
    echo DB_HOST=localhost >> .env
    echo DB_USER=root >> .env
    echo DB_PASSWORD= >> .env
    echo DB_NAME=sera_inventory >> .env
    echo DB_PORT=3306 >> .env
    echo. >> .env
    echo # JWT Secret >> .env
    for /f %%i in ('node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"') do echo JWT_SECRET=%%i >> .env
    echo JWT_EXPIRE=7d >> .env
    echo. >> .env
    echo # URLs >> .env
    echo CLIENT_URL=http://localhost:3000 >> .env
    echo SERVER_URL=http://localhost:5000 >> .env
    echo. >> .env
    echo # Optional >> .env
    echo CHAPA_SECRET_KEY= >> .env
    echo TELEGRAM_BOT_TOKEN= >> .env
    echo ENABLE_TELEGRAM_POLLING=false >> .env
    
    echo ✅ .env file created!
)

echo.
echo ✅ .env file exists
echo.

echo Installing dependencies...
call npm install

if errorlevel 1 (
    echo.
    echo ❌ npm install failed!
    echo Make sure Node.js is installed.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   STARTING SERVER
echo ========================================
echo.
echo Server will start on: http://localhost:5000
echo.
echo Test endpoints:
echo   http://localhost:5000/api/health
echo   http://localhost:5000/api/public/categories
echo   http://localhost:5000/api/public/cities
echo   http://localhost:5000/api/public/shops
echo.
echo Press Ctrl+C to stop the server
echo.
echo ========================================
echo.

node server.js

pause
