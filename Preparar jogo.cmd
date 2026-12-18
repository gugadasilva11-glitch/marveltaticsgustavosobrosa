@echo off
setlocal
cd /d "%~dp0"
echo Preparando Marvel tatics...
copy /y /b pacotes\exe0.part+pacotes\exe1.part+pacotes\exe2.part+pacotes\exe3.part+pacotes\exe4.part+pacotes\exe5.part "Marvel tatics.exe" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.exe" SHA256 | findstr.exe /i /c:"0233a8595194d1b5d4b7baec80d14bc7066292fcb86428371e4c284bf74a9012" >nul || goto erro
copy /y /b pacotes\apk0.part+pacotes\apk1.part+pacotes\apk2.part+pacotes\apk3.part+pacotes\apk4.part "pacotes\Marvel tatics.apk" >nul || goto erro
certutil.exe -hashfile "pacotes\Marvel tatics.apk" SHA256 | findstr.exe /i /c:"5a8ef57c2655b209f676fa6c74a54ea9c314941dddd7c656c6d054e4b8acf4b4" >nul || goto erro
echo APK salvo em pacotes.
echo Pronto! Abra Marvel tatics.exe para jogar.
pause
exit /b 0
:erro
echo Falha ao montar os pacotes. Extraia o ZIP inteiro e tente novamente.
pause
exit /b 1

