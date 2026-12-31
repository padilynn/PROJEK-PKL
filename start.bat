@echo off
echo Starting FinTrack...

REM Start MySQL XAMPP
echo Checking MySQL...
tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I /N "mysqld.exe" >NUL
if "%ERRORLEVEL%"=="1" (
    echo Starting MySQL...
    start "" /B "C:\xampp\mysql\bin\mysqld.exe" --standalone
    timeout /t 4 /nobreak >NUL
    echo MySQL started!
) else (
    echo MySQL already running.
)

REM Start Next.js
echo Starting Next.js dev server...
npm run dev
