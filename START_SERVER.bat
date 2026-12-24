@echo off
cd /d "%~dp0"
where py >nul 2>nul || (echo Install Python or use START.bat & pause & exit /b 1)
start "CORVI server - close to stop" py -3 -m http.server 8765 --bind 127.0.0.1
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:8765/
