@echo off
title Stop ModelFlow
color 0C
cls
echo ================================================================
echo               STOPPING MODELFLOW APPLICATION
echo ================================================================
echo.

cd /d "%~dp0"

:: 1. Stop Docker containers if running
docker info >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [*] Stopping Docker containers...
    docker compose down
)

:: 2. Stop any native background processes
echo [*] Stopping any native backend and frontend background processes...
taskkill /f /fi "WINDOWTITLE eq ModelFlow Backend API*" >nul 2>&1
taskkill /f /fi "WINDOWTITLE eq ModelFlow Frontend UI*" >nul 2>&1

echo.
echo [+] ModelFlow has been stopped successfully.
echo ================================================================
echo.
timeout /t 3
