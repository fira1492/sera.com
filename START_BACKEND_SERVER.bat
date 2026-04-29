@echo off
echo ========================================
echo Starting Sera Backend Server
echo ========================================
echo.

cd deploy_package\backend

echo Checking if .env file exists...
if not exist .env (
    echo ERROR: .env file not found!
    echo.
    echo Please create a .env file with the following variables:
    echo.
    echo JWT_SECRET=your_secret_here
    echo DB_HOST=localhost
    echo DB_USER=root
    echo DB_PASSWORD=your_password
    echo DB_NAME=sera_inventory
    echo DB_PORT=3306
    echo PORT=5000
    echo NODE_ENV=development
    echo.
    pause
    exit /b 1
)

echo .env file found!
echo.
echo Installing dependencies...
call npm install

echo.
echo Starting server on port 5000...
echo.
echo Backend will be available at: http://localhost:5000
echo API endpoints at: http://localhost:5000/api
echo.
echo Press Ctrl+C to stop the server
echo.

node server.js

pause
