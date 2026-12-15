@echo off
setlocal
cd /d "%~dp0"
echo Preparando Marvel tatics...
copy /y /b pacotes\exe0.part+pacotes\exe1.part+pacotes\exe2.part+pacotes\exe3.part+pacotes\exe4.part "Marvel tatics.exe" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.exe" SHA256 | findstr.exe /i /c:"6ab2b2bb3ca0358a758ff370302c2f56935cfceaa29a96c05494bd4f0b50914d" >nul || goto erro
copy /y /b pacotes\apk0.part+pacotes\apk1.part+pacotes\apk2.part+pacotes\apk3.part "Marvel tatics.apk" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.apk" SHA256 | findstr.exe /i /c:"1191033d053eb83941205af74b52fca74c4278c6a4cba5d36f0120478611ad23" >nul || goto erro
echo Pronto! Abra Marvel tatics.exe para jogar.
pause
exit /b 0
:erro
echo Falha ao montar os pacotes. Extraia o ZIP inteiro e tente novamente.
pause
exit /b 1

