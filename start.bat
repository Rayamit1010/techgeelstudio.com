@echo off
title TechGeekStudio Dev Servers
color 0A

echo ============================================
echo   TechGeekStudio — Starting Dev Servers
echo ============================================
echo.

REM Start Laravel backend in a new window
echo [1/2] Starting Laravel backend on http://localhost:8000 ...
start "TGS Backend (Laravel)" cmd /k "cd /d "%~dp0backend" && php artisan serve --port=8000"

REM Wait a moment for backend to boot
timeout /t 2 /nobreak >nul

REM Start Next.js frontend in a new window
echo [2/2] Starting Next.js frontend on http://localhost:3001 ...
start "TGS Frontend (Next.js)" cmd /k "cd /d "%~dp0frontend" && npm run dev -- --port 3001"

echo.
echo ============================================
echo   Both servers are starting in new windows
echo   Backend:  http://localhost:8000
echo   Frontend: http://localhost:3001
echo   Dashboard: http://localhost:3001/dashboard
echo ============================================
echo.
echo Press any key to close this window...
pause >nul
