# ModelFlow Pytest Runner
Write-Host "Running ModelFlow Backend Pytest Suite..." -ForegroundColor Cyan
.venv\Scripts\python.exe -m pytest backend/tests -v
