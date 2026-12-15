@echo off
setlocal
cd /d "%~dp0"
echo Preparando Marvel tatics...
copy /y /b pacotes\exe0.part+pacotes\exe1.part+pacotes\exe2.part+pacotes\exe3.part+pacotes\exe4.part "Marvel tatics.exe" >nul || goto erro
certutil.exe -hashfile "Marvel tatics.exe" SHA256 | findstr.exe /i /c:"59705bcc161567ec6088b07832da5e172ed0f33522a4bd11897d39dfdd5dc54d" >nul || goto erro
copy /y /b pacotes\apk0.part+pacotes\apk1.part+pacotes\apk2.part+pacotes\apk3.part "pacotes\Marvel tatics.apk" >nul || goto erro
certutil.exe -hashfile "pacotes\Marvel tatics.apk" SHA256 | findstr.exe /i /c:"185d02d22d849e64b346da9347b7f8aa7573cd7009101a354158a188a7a56250" >nul || goto erro
echo APK salvo em pacotes.
echo Pronto! Abra Marvel tatics.exe para jogar.
pause
exit /b 0
:erro
echo Falha ao montar os pacotes. Extraia o ZIP inteiro e tente novamente.
pause
exit /b 1

