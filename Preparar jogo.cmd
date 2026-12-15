@echo off
setlocal
cd /d "%~dp0"
echo Preparando Marvel tatics...
copy /y /b pacotes\exe0.part+pacotes\exe1.part+pacotes\exe2.part+pacotes\exe3.part "Marvel tatics.exe" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.exe" SHA256 | findstr.exe /i /c:"c5c83a8cb4be0b511686e60c3890cbd94311e7c26139875a2568d3add73f379a" >nul || goto erro
copy /y /b pacotes\apk0.part+pacotes\apk1.part+pacotes\apk2.part "Marvel tatics.apk" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.apk" SHA256 | findstr.exe /i /c:"40956516996758227849a806f1486cc8f599bbd8134d7df3f557c5e1e5b90b32" >nul || goto erro
echo Pronto! Abra Marvel tatics.exe para jogar.
pause
exit /b 0
:erro
echo Falha ao montar os pacotes. Extraia o ZIP inteiro e tente novamente.
pause
exit /b 1
