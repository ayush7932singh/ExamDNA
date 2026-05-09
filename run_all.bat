@echo off
echo Starting ExamDNA All Services...

:: 1. Start Backend (Spring Boot)
start "ExamDNA Backend" cmd /k "cd examdna-backend\backend && .\mvnw spring-boot:run"

:: 2. Start AI Service (FastAPI)
start "ExamDNA AI Service" cmd /k "cd examdna-ai && venv\Scripts\activate && uvicorn main:app --port 8001"

:: 3. Start Frontend (Vite)
start "ExamDNA Frontend" cmd /k "cd examdna-frontend && npm run dev"

echo All services are starting in separate windows.
pause
