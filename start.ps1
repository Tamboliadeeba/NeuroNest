# NeuroNest — Start Script (PowerShell)
Write-Host "============================================" -ForegroundColor Cyan
Write-Host " NeuroNest — Starting Application" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Check for server/.env
if (-not (Test-Path "server\.env")) {
    Write-Host "[INFO] server\.env not found — creating from example..." -ForegroundColor Yellow
    Copy-Item "server\.env.example" "server\.env"
    Write-Host "[OK] server\.env created. Edit it to set your OPENAI_API_KEY if needed." -ForegroundColor Green
}

# Check MongoDB
$mongoAvailable = $null
try { $mongoAvailable = & mongod --version 2>&1 } catch {}
if (-not $mongoAvailable) {
    Write-Host "[WARNING] MongoDB not found in PATH." -ForegroundColor Yellow
    Write-Host "  Make sure MongoDB is running, or update MONGODB_URI in server\.env to use MongoDB Atlas." -ForegroundColor Yellow
    Write-Host ""
}

Write-Host "Starting server and client..." -ForegroundColor Green
Write-Host "  Backend  -> http://localhost:5000" -ForegroundColor Gray
Write-Host "  Frontend -> http://localhost:5173" -ForegroundColor Gray
Write-Host ""
Write-Host "Press Ctrl+C to stop." -ForegroundColor Gray
Write-Host ""

npm run dev
