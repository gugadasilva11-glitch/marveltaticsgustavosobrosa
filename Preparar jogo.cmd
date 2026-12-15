@echo off
setlocal
cd /d "%~dp0"
echo Preparando Marvel tatics...
copy /y /b pacotes\exe0.part+pacotes\exe1.part+pacotes\exe2.part+pacotes\exe3.part+pacotes\exe4.part "Marvel tatics.exe" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.exe" SHA256 | findstr.exe /i /c:"e29a05c9169f254508c4af8ecb8244ff674138f725f52e5ef215eaa4218fc31d" >nul || goto erro
copy /y /b pacotes\apk0.part+pacotes\apk1.part+pacotes\apk2.part "Marvel tatics.apk" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.apk" SHA256 | findstr.exe /i /c:"1b794f32dc2bf4459faacf04d88a5f6dc16763cbe843592dc8614ad371dbba58" >nul || goto erro
echo Pronto! Abra Marvel tatics.exe para jogar.
pause
exit /b 0
:erro
echo Falha ao montar os pacotes. Extraia o ZIP inteiro e tente novamente.
pause
exit /b 1
