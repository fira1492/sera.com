@echo off
echo ========================================
echo Replace ALL localhost with Production URL
echo ========================================
echo.

echo Searching and replacing localhost references...
echo.

REM Replace in test files
echo Fixing server/test_reg.js...
powershell -Command "(Get-Content 'server/test_reg.js') -replace 'http://localhost:5000', 'https://sera-inventory.com' | Set-Content 'server/test_reg.js'"

echo Fixing server/verify_security.js...
powershell -Command "(Get-Content 'server/verify_security.js') -replace 'localhost', 'sera-inventory.com' | Set-Content 'server/verify_security.js'"
powershell -Command "(Get-Content 'server/verify_security.js') -replace 'port: 5000', 'port: 443' | Set-Content 'server/verify_security.js'"
powershell -Command "(Get-Content 'server/verify_security.js') -replace 'require\(''http''\)', 'require(''https'')' | Set-Content 'server/verify_security.js'"

REM Fix client configuration
echo Fixing client/.env.local...
(
echo # Frontend Environment Variables
echo # Backend API URL - Production Server
echo NEXT_PUBLIC_API_URL=https://sera-inventory.com/api
) > client\.env.local

echo Fixing client/next.config.js...
powershell -Command "(Get-Content 'client/next.config.js') -replace 'http://localhost:5000/api', 'https://sera-inventory.com/api' | Set-Content 'client/next.config.js'"

REM Fix any remaining references in documentation
echo Updating documentation files...
for %%f in (*.md *.txt) do (
    if exist "%%f" (
        powershell -Command "(Get-Content '%%f') -replace 'http://localhost:5000', 'https://sera-inventory.com' | Set-Content '%%f'" 2>nul
        powershell -Command "(Get-Content '%%f') -replace 'localhost:5000', 'sera-inventory.com' | Set-Content '%%f'" 2>nul
    )
)

echo.
echo ========================================
echo Verification
echo ========================================
echo.

echo Checking client/.env.local:
type client\.env.local

echo.
echo Checking for remaining localhost references:
findstr /r /s "localhost:5000\|localhost:1000" client\*.* server\*.* 2>nul
if %errorlevel% equ 0 (
    echo ⚠️  Found remaining localhost references above
) else (
    echo ✅ No localhost references found
)

echo.
echo ========================================
echo Complete!
echo ========================================
echo.
echo All localhost references have been replaced with:
echo https://sera-inventory.com
echo.
echo Next steps:
echo 1. Clear browser cache completely
echo 2. Restart frontend: COMPLETE_RESET.bat
echo 3. Open in incognito mode
echo 4. Test the application
echo.
pause