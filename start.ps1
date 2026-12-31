# FinTrack Startup Script
Write-Host "Starting FinTrack..." -ForegroundColor Cyan

# 1. Start MySQL if not running
$mysql = Get-Process -Name "mysqld" -ErrorAction SilentlyContinue
if (-not $mysql) {
    Write-Host "Starting MySQL..." -ForegroundColor Yellow
    Start-Process -FilePath "C:\xampp\mysql\bin\mysqld.exe" -ArgumentList "--standalone" -WindowStyle Hidden
    Start-Sleep -Seconds 4
    Write-Host "MySQL started" -ForegroundColor Green
} else {
    Write-Host "MySQL already running (PID: $($mysql.Id))" -ForegroundColor Green
}

# 2. Test MySQL connection
$port = netstat -ano | findstr ":3306"
if ($port) {
    Write-Host "MySQL listening on port 3306" -ForegroundColor Green
} else {
    Write-Host "WARNING: MySQL not on port 3306!" -ForegroundColor Red
}

# 3. Start Next.js dev server
Write-Host "Starting Next.js on http://localhost:3000..." -ForegroundColor Cyan
Set-Location $PSScriptRoot
npm run dev
