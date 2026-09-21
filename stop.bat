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
if %ERRORLEVEL% EQU 0 goto :STOP_DOCKER

:STOP_NATIVE
echo [*] Stopping any native background processes...
taskkill /f /fi "WINDOWTITLE eq ModelFlow Backend API*" >nul 2>&1
taskkill /f /fi "WINDOWTITLE eq ModelFlow Frontend UI*" >nul 2>&1
goto :DONE

:STOP_DOCKER
echo [*] Stopping Docker containers...
docker compose down
echo [*] Stopping any background tasks...
taskkill /f /fi "WINDOWTITLE eq ModelFlow Backend API*" >nul 2>&1
taskkill /f /fi "WINDOWTITLE eq ModelFlow Frontend UI*" >nul 2>&1
goto :DONE

:DONE
echo.
echo [+] ModelFlow has been stopped successfully.
echo ================================================================
echo.
ping 127.0.0.1 -n 3 >nul
