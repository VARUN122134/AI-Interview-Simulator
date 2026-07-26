@echo off
title AI Interview Simulator - Launcher
echo.
echo ============================================================
echo   AI-Powered Virtual Interview Simulator - First-Time Setup
echo ============================================================
echo.

:: Check Python
python --version > nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python is not installed or not in PATH.
    echo Please install Python 3.12 from https://www.python.org/downloads/
    pause
    exit /b 1
)

:: Check Node.js
node --version > nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Python found.
echo [OK] Node.js found.
echo.

:: Create backend venv
IF NOT EXIST "backend\venv312" (
    echo [INFO] Creating Python virtual environment...
    python -m venv backend\venv312
)

:: Install Python deps
echo [INFO] Installing Python dependencies...
backend\venv312\Scripts\pip install -r backend\requirements.txt --use-deprecated=legacy-resolver

:: Create .env if missing
IF NOT EXIST "backend\.env" (
    echo [INFO] Creating .env from template...
    copy backend\.env.example backend\.env
    echo.
    echo [ACTION REQUIRED] Please edit backend\.env and add your API keys!
    echo Opening the file for you...
    notepad backend\.env
    echo.
    echo Press Enter when you have saved the .env file...
    pause
)

:: Install frontend deps
echo [INFO] Installing frontend dependencies...
cd frontend
node "%~dp0frontend\node_modules\.bin\next" --version > nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    call npm install --silent
)
cd ..

:: Download models
echo [INFO] Checking AI face tracking models...
backend\venv312\Scripts\python.exe download_models.py

echo.
echo [SUCCESS] Setup complete! Run START.ps1 to launch the app.
echo.
pause
