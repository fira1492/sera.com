@echo off
echo ========================================
echo Starting Sera - Full Stack Application
echo ========================================
echo.
echo This will start both Backend and Frontend servers
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to continue...
pause > nul

echo.
echo Starting Backend Server...
start "Sera Backend" cmd /k "cd deploy_package\backend && node server.js"

timeout /t 3 > nul

echo Starting Frontend Server...
start "Sera Frontend" cmd /k "cd client && npm run dev"

echo.
echo ========================================
echo Both servers are starting!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Two new windows have opened for each server.
echo Close those windows to stop the servers.
echo.
pause
