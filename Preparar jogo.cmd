@echo off
setlocal
cd /d "%~dp0"
echo Preparando Marvel tatics...
copy /y /b pacotes\exe0.part+pacotes\exe1.part+pacotes\exe2.part+pacotes\exe3.part+pacotes\exe4.part "Marvel tatics.exe" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.exe" SHA256 | findstr.exe /i /c:"96990a375448f955808ababfa07ffb6b4032ba7c9e8496e30f988c81be37673c" >nul || goto erro
copy /y /b pacotes\apk0.part+pacotes\apk1.part+pacotes\apk2.part+pacotes\apk3.part "Marvel tatics.apk" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.apk" SHA256 | findstr.exe /i /c:"93662deb1b57add31700c335b9d2583f0546b610b1f49a615fc0ee8b68617a74" >nul || goto erro
echo Pronto! Abra Marvel tatics.exe para jogar.
pause
exit /b 0
:erro
echo Falha ao montar os pacotes. Extraia o ZIP inteiro e tente novamente.
pause
exit /b 1

