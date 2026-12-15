@echo off
setlocal
cd /d "%~dp0"
echo Preparando Marvel tatics...
copy /y /b pacotes\exe0.part+pacotes\exe1.part+pacotes\exe2.part+pacotes\exe3.part+pacotes\exe4.part "Marvel tatics.exe" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.exe" SHA256 | findstr.exe /i /c:"ef53500823305861b863494409c09f8c18da209f93ea864a5f1dad2c6b17662b" >nul || goto erro
copy /y /b pacotes\apk0.part+pacotes\apk1.part+pacotes\apk2.part "Marvel tatics.apk" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.apk" SHA256 | findstr.exe /i /c:"f3f27339ab5a8cf7abd9d5a208d4d2fdba6c3a96533392ef1d1b3b37decc4003" >nul || goto erro
echo Pronto! Abra Marvel tatics.exe para jogar.
pause
exit /b 0
:erro
echo Falha ao montar os pacotes. Extraia o ZIP inteiro e tente novamente.
pause
exit /b 1
