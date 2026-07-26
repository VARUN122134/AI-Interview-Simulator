# AI Interview Simulator Launcher
# Double-click this file to start both Backend and Frontend

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  AI-Powered Virtual Interview Simulator  " -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Check if backend venv exists
$venvPath = "$PSScriptRoot\backend\venv312\Scripts\python.exe"
if (-not (Test-Path $venvPath)) {
    Write-Host "[ERROR] Python virtual environment not found at backend\venv312" -ForegroundColor Red
    Write-Host "Please run setup.ps1 first." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if frontend node_modules exist
$nodePath = "$PSScriptRoot\frontend\node_modules"
if (-not (Test-Path $nodePath)) {
    Write-Host "[ERROR] Frontend dependencies not installed." -ForegroundColor Red
    Write-Host "Please run setup.ps1 first." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Download face-api models if missing
$modelsPath = "$PSScriptRoot\frontend\public\models"
if (-not (Test-Path "$modelsPath\tiny_face_detector_model-shard1")) {
    Write-Host "[INFO] Downloading AI face tracking models..." -ForegroundColor Yellow
    & $venvPath "$PSScriptRoot\download_models.py"
}

Write-Host "[OK] Starting Python Backend (FastAPI on port 8000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '$venvPath' -m uvicorn main:app --port 8000; Read-Host 'Backend stopped. Press Enter to close'" -WorkingDirectory "$PSScriptRoot\backend"

Start-Sleep -Seconds 3

Write-Host "[OK] Starting Next.js Frontend (on port 3000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", "npm run dev; Read-Host 'Frontend stopped. Press Enter to close'" -WorkingDirectory "$PSScriptRoot\frontend"

Start-Sleep -Seconds 4

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  Both servers are starting up!" -ForegroundColor Green
Write-Host "  Opening app in browser..." -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "  App URL   : http://localhost:3000" -ForegroundColor Cyan
Write-Host "  API Docs  : http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Close the two opened terminal windows to stop the servers." -ForegroundColor Yellow
Write-Host ""

Start-Sleep -Seconds 3
Start-Process "http://localhost:3000"

Read-Host "Press Enter to close this launcher"
