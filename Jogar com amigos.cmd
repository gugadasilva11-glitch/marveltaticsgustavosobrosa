@echo off
setlocal
cd /d "%~dp0"
where cloudflared.exe >nul 2>nul
if errorlevel 1 (
 echo Instale o cloudflared com winget install --id Cloudflare.cloudflared -e
 pause
 exit /b 1
)
call :ready
if not errorlevel 1 goto tunnel
start "Marvel tatics - servidor" "Marvel tatics.exe" --no-browser
for /l %%i in (1,1,30) do (
 call :ready
 if not errorlevel 1 goto tunnel
 timeout /t 1 /nobreak >nul
)
echo O servidor nao iniciou. Verifique se a porta 4188 esta livre.
pause
exit /b 1
:ready
curl.exe --silent --fail --max-time 2 http://127.0.0.1:4188/api/info | findstr /c:"marvel-tatics-sete" >nul
exit /b %errorlevel%
:tunnel
echo Envie o endereco trycloudflare.com abaixo ao amigo e compartilhe o codigo da sala.
cloudflared tunnel --url http://127.0.0.1:4188
pause
