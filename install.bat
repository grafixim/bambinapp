@echo off
chcp 65001 >nul 2>&1
title BambinApp - Installation

echo.
echo  ====================================================
echo.
echo     B A M B I N A P P  -  Installation
echo.
echo     L'univers tech des tout petits
echo.
echo  ====================================================
echo.

:: ─────────────────────────────────────────────
:: 1. Check if Node.js is installed
:: ─────────────────────────────────────────────
echo  [1/5] Verification de Node.js...

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo  X  Node.js n'est pas installe !
    echo.
    echo  Node.js est necessaire pour faire fonctionner BambinApp.
    echo.
    echo  >> Telechargez-le ici : https://nodejs.org
    echo     Cliquez sur "LTS" (version recommandee)
    echo     Installez-le (Suivant, Suivant, Suivant...)
    echo     Ensuite relancez ce fichier install.bat
    echo.
    echo  Appuyez sur une touche pour ouvrir le site de telechargement...
    pause >nul
    start https://nodejs.org
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo  [OK] Node.js trouve : %NODE_VER%

:: Check Node.js version (need >= 18)
for /f "tokens=1 delims=v" %%m in ('node -v') do set NODE_MAJOR=%%m
for /f "tokens=1 delims=." %%n in ("%NODE_MAJOR%") do set NODE_MAJOR_NUM=%%n

if %NODE_MAJOR_NUM% lss 18 (
    echo.
    echo  X  Votre version de Node.js est trop ancienne : %NODE_VER%
    echo  BambinApp necessaire Node.js 18 ou superieur.
    echo.
    echo  Telechargez la derniere version : https://nodejs.org
    echo  Appuyez sur une touche pour ouvrir le site...
    pause >nul
    start https://nodejs.org
    exit /b 1
)

:: ─────────────────────────────────────────────
:: 2. Install dependencies
:: ─────────────────────────────────────────────
echo.
echo  [2/5] Installation des dependances...
echo  (Cela peut prendre 1 a 2 minutes la premiere fois)

call npm install
if %errorlevel% neq 0 (
    echo.
    echo  X  Erreur lors de l'installation des dependances.
    echo  Verifiez votre connexion internet et reessayez.
    echo.
    echo  Vous pouvez aussi essayer : npm install --force
    echo.
    pause
    exit /b 1
)
echo  [OK] Dependances installees avec succes !

:: ─────────────────────────────────────────────
:: 3. Generate Prisma client
:: ─────────────────────────────────────────────
echo.
echo  [3/5] Preparation de la base de donnees...

call npx prisma generate
if %errorlevel% neq 0 (
    echo.
    echo  X  Erreur lors de la generation de Prisma.
    echo.
    pause
    exit /b 1
)
echo  [OK] Client Prisma genere.

:: ─────────────────────────────────────────────
:: 4. Push database schema
:: ─────────────────────────────────────────────
echo.
echo  [4/5] Initialisation de la base de donnees...

call npx prisma db push --accept-data-loss
if %errorlevel% neq 0 (
    echo.
    echo  !  Attention : la base de donnees existe deja.
    echo     Mise a jour en cours...
    call npx prisma db push --accept-data-loss
    if %errorlevel% neq 0 (
        echo.
        echo  X  Erreur lors de la mise a jour de la base de donnees.
        echo.
        pause
        exit /b 1
    )
)
echo  [OK] Base de donnees initialisee.

:: ─────────────────────────────────────────────
:: 5. Build the application
:: ─────────────────────────────────────────────
echo.
echo  [5/5] Construction de l'application...
echo  (Preparation de l'environnement pour les enfants...)

call npm run build
if %errorlevel% neq 0 (
    echo.
    echo  X  Erreur lors de la construction de l'application.
    echo.
    echo  Essayez dans ce terminal : npm run build
    echo  pour voir les details de l'erreur.
    echo.
    pause
    exit /b 1
)
echo  [OK] Application construite avec succes !

:: ─────────────────────────────────────────────
:: Done!
:: ─────────────────────────────────────────────
echo.
echo  ====================================================
echo.
echo   [OK]  Installation terminee avec succes !
echo.
echo  ====================================================
echo.
echo  Pour lancer BambinApp, double-cliquez sur :
echo     start.bat
echo.
echo  Ou dans ce terminal, tapez : npm start
echo.
echo  L'application sera accessible a l'adresse :
echo     http://localhost:3000
echo.
echo  Conseil : creez un raccourci de start.bat sur le bureau
echo  pour que les enfants puissent lancer l'app facilement !
echo.
pause
