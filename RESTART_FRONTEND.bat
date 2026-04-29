@echo off
echo ========================================
echo Restarting Frontend with Correct Config
echo ========================================
echo.

echo Step 1: Stopping any running Next.js processes...
taskkill /F /IM node.exe /FI "WINDOWTITLE eq Sera Frontend*" 2>nul
timeout /t 2 > nul

echo.
echo Step 2: Clearing Next.js cache...
cd client
if exist .next rmdir /s /q .next
if exist out rmdir /s /q out

echo.
echo Step 3: Verifying environment configuration...
if exist .env.local (
    echo ✅ .env.local found
    type .env.local
) else (
    echo ⚠️  Creating .env.local...
    echo NEXT_PUBLIC_API_URL=https://sera-inventory.com/api > .env.local
)

echo.
echo Step 4: Starting frontend server...
echo.
echo Frontend will be available at: http://localhost:3000
echo API configured to: https://sera-inventory.com/api
echo.
echo Press Ctrl+C to stop the server
echo.

start "Sera Frontend" cmd /k "npm run dev"

cd ..

echo.
echo ========================================
echo Frontend server starting...
echo ========================================
echo.
echo A new window has opened for the frontend server.
echo.
echo IMPORTANT:
echo - Backend is at: https://sera-inventory.com/api
echo - Make sure backend server is running
echo - Clear browser cache if issues persist
echo - Check browser console for errors
echo.
pause
