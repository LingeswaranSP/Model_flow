@echo off
title ModelFlow - Intelligent AI Model Router
color 0B
cls
echo ================================================================
echo           MODELFLOW - 1-CLICK APPLICATION LAUNCHER
echo ================================================================
echo.

cd /d "%~dp0"

:: 1. Ensure .env exists
if not exist .env copy .env.example .env >nul

:: 2. Check if Docker daemon is running
echo [*] Checking Docker daemon status...
docker info >nul 2>&1
if %ERRORLEVEL% EQU 0 goto :USE_DOCKER

:: 3. Fallback: Run natively via Python + Node
echo [-] Docker is not running. Starting natively with Python and Node...
echo.

if not exist .venv\Scripts\python.exe (
    echo [*] Creating virtual environment...
    python -m venv .venv
    echo [*] Installing requirements...
    .venv\Scripts\pip install -r backend\requirements.txt
)

:: Seed database if needed
.venv\Scripts\python scripts\seed_db.py

:: Start Backend in minimized window
echo [*] Starting ModelFlow Backend on port 8000...
start "ModelFlow Backend API" /min cmd /c ".venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000"

:: Start Frontend in minimized window
echo [*] Starting ModelFlow Frontend on port 5173...
start "ModelFlow Frontend UI" /min cmd /c "cd /d "%~dp0frontend" && npm.cmd run dev"

echo [*] Opening ModelFlow in your default browser...
ping 127.0.0.1 -n 4 >nul
start http://localhost:5173
goto :RUNNING

:USE_DOCKER
echo [+] Docker is active! Launching ModelFlow containers...
docker compose up -d
echo.
echo [+] ModelFlow is online!
echo [*] Opening ModelFlow in your default browser...
ping 127.0.0.1 -n 3 >nul
start http://localhost:5173
goto :RUNNING

:RUNNING
echo.
echo ================================================================
echo  ModelFlow is running!
echo  - Web Dashboard: http://localhost:5173
echo  - API Docs:      http://localhost:8000/docs
echo.
echo  To stop ModelFlow anytime, double-click 'stop.bat'
echo ================================================================
echo.
pause
