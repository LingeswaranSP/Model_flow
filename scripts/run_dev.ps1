# ModelFlow Local Development Runner
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "Starting ModelFlow Local Development Environment" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "Creating .env from .env.example..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
}

# Run database setup
Write-Host "Ensuring database tables and models are seeded..." -ForegroundColor Green
.venv\Scripts\python.exe scripts\seed_db.py

Write-Host "`nTo start backend and frontend concurrently:" -ForegroundColor Green
Write-Host "Terminal 1 (Backend):" -ForegroundColor White
Write-Host "  .venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --port 8000" -ForegroundColor Yellow
Write-Host "Terminal 2 (Frontend):" -ForegroundColor White
Write-Host "  cd frontend; npm.cmd run dev" -ForegroundColor Yellow
Write-Host "Access Dashboard: http://localhost:5173" -ForegroundColor Cyan
