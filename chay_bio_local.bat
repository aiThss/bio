@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ======================================================
echo   aiThss Bio Flagship (danhthai.id.vn) - Chay Local
echo ======================================================
if not exist "node_modules" (
  echo [1/3] Dang cai dat thu vien npm...
  call npm install
  if errorlevel 1 pause & exit /b 1
)
echo [2/3] Dang build giao dien production...
call npm run build
if errorlevel 1 pause & exit /b 1
echo [3/3] Dang khoi dong may chu tai http://localhost:3000 ...
start "" "http://localhost:3000"
call npm start
pause
