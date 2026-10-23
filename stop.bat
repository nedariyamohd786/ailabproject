@echo off
setlocal

echo ====================================================================
echo        Stopping IANT AI Network Monitor Dashboard
echo ====================================================================
echo.

echo [*] Terminating processes listening on port 8000 (Backend)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING') do (
    taskkill /F /PID %%a >nul 2>&1
)

echo [*] Terminating processes listening on port 5173 (Frontend)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173 ^| findstr LISTENING') do (
    taskkill /F /PID %%a >nul 2>&1
)

echo [+] All monitor services have been stopped.
echo.
pause
