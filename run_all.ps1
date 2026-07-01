# Start all ExamDNA services in separate PowerShell windows

Write-Host "Starting ExamDNA All Services..." -ForegroundColor Green

# 1. Start Backend (Spring Boot)
Write-Host "Launching Spring Boot Backend (Port 8080)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd examdna-backend\backend; .\mvnw spring-boot:run"

# 2. Start AI Service (FastAPI)
Write-Host "Launching FastAPI AI Service (Port 8001)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd examdna-ai; .\venv\Scripts\Activate.ps1; uvicorn main:app --port 8001"

# 3. Start Frontend (Vite)
Write-Host "Launching Vite Frontend (Port 5173)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd examdna-frontend; npm run dev"

Write-Host "All services are starting in separate windows." -ForegroundColor Green
