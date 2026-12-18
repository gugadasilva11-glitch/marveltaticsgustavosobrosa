@echo off
setlocal
cd /d "%~dp0"
echo Preparando Marvel tatics...
copy /y /b pacotes\exe0.part+pacotes\exe1.part+pacotes\exe2.part+pacotes\exe3.part+pacotes\exe4.part+pacotes\exe5.part "Marvel tatics.exe" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.exe" SHA256 | findstr.exe /i /c:"de5dc63ea6d6e1cb9d006ced4d7eb1c3fe07a895a82e3d50522cd16754368df2" >nul || goto erro
copy /y /b pacotes\apk0.part+pacotes\apk1.part+pacotes\apk2.part+pacotes\apk3.part+pacotes\apk4.part "pacotes\Marvel tatics.apk" >nul || goto erro
certutil.exe -hashfile "pacotes\Marvel tatics.apk" SHA256 | findstr.exe /i /c:"c43a98384c4f491432705d837180289cb796de75108e15114e7d9620dbc7ad43" >nul || goto erro
echo APK salvo em pacotes.
echo Pronto! Abra Marvel tatics.exe para jogar.
pause
exit /b 0
:erro
echo Falha ao montar os pacotes. Extraia o ZIP inteiro e tente novamente.
pause
exit /b 1

