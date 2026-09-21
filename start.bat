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
if not exist .env (
    echo [*] Initializing configuration (.env)...
    copy .env.example .env >nul
)

:: 2. Check if Docker daemon is running
echo [*] Checking Docker daemon status...
docker info >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [+] Docker is active! Launching ModelFlow via Docker containers...
    docker compose up -d
    echo.
    echo [+] ModelFlow is online!
    echo [*] Opening ModelFlow in your default browser...
    timeout /t 2 /nobreak >nul
    start http://localhost:5173
    goto :RUNNING
)

:: 3. Fallback: Launch natively if Docker is not active
echo [-] Docker daemon is not active. Launching natively via Python + Node...
echo.

if not exist .venv\Scripts\python.exe (
    echo [*] Creating virtual environment...
    python -m venv .venv
    echo [*] Installing requirements...
    .venv\Scripts\pip install -r backend\requirements.txt
)

:: Ensure database tables are seeded
.venv\Scripts\python scripts\seed_db.py

:: Start Backend in minimized window
echo [*] Starting ModelFlow Backend API (Port 8000)...
start "ModelFlow Backend API" /min cmd /c ".venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000"

:: Start Frontend in minimized window
echo [*] Starting ModelFlow Frontend UI (Port 5173)...
start "ModelFlow Frontend UI" /min cmd /c "cd frontend && npm.cmd run dev"

echo [*] Waiting 3 seconds for services to initialize...
timeout /t 3 /nobreak >nul
start http://localhost:5173

:RUNNING
echo.
echo ================================================================
echo  ModelFlow is running and accessible at:
echo  - Frontend Dashboard: http://localhost:5173
echo  - Backend API Docs:   http://localhost:8000/docs
echo.
echo  To stop ModelFlow, double-click 'stop.bat'
echo ================================================================
echo.
pause
