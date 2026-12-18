@echo off
setlocal
cd /d "%~dp0"
echo Preparando Marvel tatics...
copy /y /b pacotes\exe0.part+pacotes\exe1.part+pacotes\exe2.part+pacotes\exe3.part+pacotes\exe4.part+pacotes\exe5.part "Marvel tatics.exe" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.exe" SHA256 | findstr.exe /i /c:"3177350be71f55a7ec4170cc750b3a27926f251e9a2eba806b842d79c9aafbb6" >nul || goto erro
copy /y /b pacotes\apk0.part+pacotes\apk1.part+pacotes\apk2.part+pacotes\apk3.part+pacotes\apk4.part "pacotes\Marvel tatics.apk" >nul || goto erro
certutil.exe -hashfile "pacotes\Marvel tatics.apk" SHA256 | findstr.exe /i /c:"2375542463ae0e7a77d581f02fd0ae856e66ee5e4c1b23888c31767c360840ef" >nul || goto erro
echo APK salvo em pacotes.
echo Pronto! Abra Marvel tatics.exe para jogar.
pause
exit /b 0
:erro
echo Falha ao montar os pacotes. Extraia o ZIP inteiro e tente novamente.
pause
exit /b 1

