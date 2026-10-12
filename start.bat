@echo off
setlocal enabledelayedexpansion

echo ====================================================================
echo        CYBERPULSE // Real-Time Windows Laptop Monitor
echo ====================================================================
echo.

cd /d "%~dp0"

:: 1. Ensure Python Virtual Environment
if not exist "venv\Scripts\python.exe" (
    echo [*] Creating Python virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo [!] Failed to create venv. Ensure Python 3.10+ is installed and on PATH.
        pause
        exit /b 1
    )
    echo [*] Installing backend dependencies...
    venv\Scripts\pip.exe install -r requirements.txt
    if errorlevel 1 (
        echo [!] Failed to install dependencies from requirements.txt.
        pause
        exit /b 1
    )
)

:: 2. Check frontend build
if not exist "frontend\dist\index.html" (
    echo [*] Building frontend static distribution...
    cd frontend
    call npm.cmd run build
    cd ..
)

echo [*] Launching FastAPI Backend on http://127.0.0.1:8000 ...
start "SmartLaptopMonitor-Backend" cmd /k "venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000"

:: Wait a brief moment for backend to initialize
timeout /t 2 /nobreak >nul

echo [*] Launching Vite Frontend Dev Server on http://127.0.0.1:5173 ...
start "SmartLaptopMonitor-Frontend" cmd /k "cd frontend && npm.cmd run dev"

:: Open default browser to the monitor
timeout /t 2 /nobreak >nul
start http://127.0.0.1:5173

echo.
echo ====================================================================
echo  [+] Application is running!
echo      - Frontend (Dev with HMR): http://127.0.0.1:5173
echo      - Backend / Production UI: http://127.0.0.1:8000
echo      - REST API Swagger Docs:   http://127.0.0.1:8000/docs
echo.
echo  To stop the application, run stop.bat or close the opened terminal windows.
echo ====================================================================
echo.
pause
