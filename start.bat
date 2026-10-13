@echo off
title IANT Network Architect
cd /d "%~dp0"

echo ====================================================================
echo        IANT NETWORK ARCHITECT // Multi-Lab Infrastructure Monitor
echo ====================================================================
echo.

:: Open in Chrome
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    echo [*] Opening in Google Chrome...
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" "http://127.0.0.1:8000/"
) else (
    echo [*] Opening in default browser...
    start "" "http://127.0.0.1:8000/"
)

echo [*] Starting FastAPI Backend on http://127.0.0.1:8000 ...
venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
pause
