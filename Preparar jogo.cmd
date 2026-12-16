@echo off
setlocal
cd /d "%~dp0"
echo Preparando Marvel tatics...
copy /y /b pacotes\exe0.part+pacotes\exe1.part+pacotes\exe2.part+pacotes\exe3.part+pacotes\exe4.part "Marvel tatics.exe" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.exe" SHA256 | findstr.exe /i /c:"8a6d25f43cd4abaaa1cd177a319867df3af41a226f026c3b00f8a93f28af792d" >nul || goto erro
copy /y /b pacotes\apk0.part+pacotes\apk1.part+pacotes\apk2.part+pacotes\apk3.part "pacotes\Marvel tatics.apk" >nul || goto erro
certutil.exe -hashfile "pacotes\Marvel tatics.apk" SHA256 | findstr.exe /i /c:"a635c257f0708d3794d2703586af145313e336bcaf76639736c5eed4a5c1516a" >nul || goto erro
echo APK salvo em pacotes.
echo Pronto! Abra Marvel tatics.exe para jogar.
pause
exit /b 0
:erro
echo Falha ao montar os pacotes. Extraia o ZIP inteiro e tente novamente.
pause
exit /b 1

