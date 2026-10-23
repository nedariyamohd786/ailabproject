@echo off
title IANT AI Network Monitor Dashboard
cd /d "%~dp0"

echo ====================================================================
echo        IANT AI NETWORK MONITOR DASHBOARD // Multi-Lab Infrastructure Monitor
echo ====================================================================
echo.
echo [*] Local Laptop URL:  http://localhost:8000/
echo [*] Mobile / Same Wi-Fi: http://192.168.1.3:8000/
echo.

:: Open in Chrome on laptop
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    echo [*] Opening in Google Chrome...
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" "http://127.0.0.1:8000/"
) else (
    echo [*] Opening in default browser...
    start "" "http://127.0.0.1:8000/"
)

echo [*] Starting FastAPI Server on 0.0.0.0:8000 (LAN + Mobile enabled)...
venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
pause
