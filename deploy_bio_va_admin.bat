@echo off
chcp 65001 >nul
echo ==============================================================
echo   Deploy aiThss Bio (danhthai.id.vn) + admin.aiths.cloud
echo ==============================================================
cd /d "d:\memory\bio"
echo [1/5] Kiem tra Bio v2 (typecheck + build + test)...
call npm run typecheck
if errorlevel 1 pause & exit /b 1
call npm run build
if errorlevel 1 pause & exit /b 1
call npm test
if errorlevel 1 pause & exit /b 1

echo [2/5] Push ma nguon Bio len GitHub (nhanh main)...
git push origin main
if errorlevel 1 pause & exit /b 1

echo [3/5] Dong bo & rebuild Dokploy container danhthai.id.vn tren VPS...
ssh -o BatchMode=yes ubuntu@149.118.46.249 "cd /opt/apps/bot-bio && git fetch origin main && git reset --hard origin/main && cd /etc/dokploy/compose/bot-bio-uo4pkr/code && sudo docker compose -p bot-bio-uo4pkr up -d --build --force-recreate"
if errorlevel 1 pause & exit /b 1

cd /d "d:\memory\admin-hub"
echo [4/5] Kiem tra & build admin.aiths.cloud...
call npm run typecheck
if errorlevel 1 pause & exit /b 1
call npm test
if errorlevel 1 pause & exit /b 1
call npm run build
if errorlevel 1 pause & exit /b 1

echo [5/5] Deploy admin.aiths.cloud len Cloudflare Workers...
set CLOUDFLARE_ACCOUNT_ID=8ccdd0f39d9060b1de9fdb6132acbcb7
call npx wrangler deploy
if errorlevel 1 pause & exit /b 1

echo.
echo Hoan tat! Mo https://danhthai.id.vn va https://admin.aiths.cloud/bio de kiem tra.
pause
