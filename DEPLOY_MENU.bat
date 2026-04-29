@echo off
:menu
cls
echo ========================================
echo   SERA INVENTORY - DEPLOYMENT MENU
echo ========================================
echo.
echo Choose an option:
echo.
echo 1. Build Frontend and Package (RECOMMENDED)
echo 2. Package Source Code Only
echo 3. Build Frontend Only
echo 4. Quick Setup (Local Development)
echo 5. Start Both Servers (Local)
echo 6. View Deployment Summary
echo 7. Exit
echo.
echo ========================================
set /p choice="Enter your choice (1-7): "

if "%choice%"=="1" goto buildpackage
if "%choice%"=="2" goto package
if "%choice%"=="3" goto buildfrontend
if "%choice%"=="4" goto setup
if "%choice%"=="5" goto start
if "%choice%"=="6" goto summary
if "%choice%"=="7" goto end

echo Invalid choice. Please try again.
timeout /t 2 > nul
goto menu

:buildpackage
cls
echo ========================================
echo Building Frontend and Creating Package
echo ========================================
echo.
call BUILD_AND_PACKAGE.bat
goto menu

:package
cls
echo ========================================
echo Creating cPanel Package (Source Code)
echo ========================================
echo.
call PACKAGE_FOR_CPANEL.bat
goto menu

:buildfrontend
cls
echo ========================================
echo Building Frontend Only
echo ========================================
echo.
call BUILD_FRONTEND.bat
goto menu

:setup
cls
echo ========================================
echo Quick Setup for Local Development
echo ========================================
echo.
call QUICK_SETUP.bat
goto menu

:start
cls
echo ========================================
echo Starting Local Servers
echo ========================================
echo.
call START_BOTH_SERVERS.bat
goto menu

:summary
cls
echo ========================================
echo Deployment Summary
echo ========================================
echo.
type DEPLOYMENT_SUMMARY.md
echo.
echo.
echo Press any key to return to menu...
pause > nul
goto menu

:end
cls
echo.
echo Thank you for using Sera Inventory!
echo.
echo For deployment help, read:
echo   - DEPLOYMENT_SUMMARY.md
echo   - CPANEL_DEPLOYMENT_GUIDE.md
echo   - SECURITY_QUICK_REFERENCE.md
echo.
timeout /t 3
exit
