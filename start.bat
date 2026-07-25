@echo off
chcp 65001 >nul 2>&1
title BambinApp

echo.
echo  ====================================================
echo.
echo     B A M B I N A P P  est en cours...
echo.
echo  ====================================================
echo.
echo  Ouverture de l'application...
echo  Des que vous voyez "Ready" ci-dessous,
echo  ouvrez votre navigateur a l'adresse :
echo.
echo  ====================================================
echo     ==  http://localhost:3000  ==
echo  ====================================================
echo.
echo  ATTENTION : Ne fermez PAS cette fenetre tant que vous jouez !
echo  Pour arreter l'application, fermez cette fenetre.
echo.

:: Open browser after 5 seconds in background
start "" cmd /c "timeout /t 5 /nobreak >nul && start http://localhost:3000"

:: Start the application
call npx next start -p 3000

:: If the server stops unexpectedly
echo.
echo  L'application s'est arretee.
echo  Pour relancer, double-cliquez sur start.bat
echo.
pause
