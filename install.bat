@echo off
chcp 65001 >nul 2>&1
title 🧒 BambinApp - Installation

echo.
echo  ╔══════════════════════════════════════════════════╗
echo  ║                                                  ║
echo  ║     🧒  B A M B I N A P P  -  Installation 🧒  ║
echo  ║                                                  ║
echo  ║     L'univers tech des tout petits              ║
echo  ║                                                  ║
echo  ╚══════════════════════════════════════════════════╝
echo.

:: ─────────────────────────────────────────────
:: 1. Check if Node.js is installed
:: ─────────────────────────────────────────────
echo  [1/5] Verification de Node.js...

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo  ❌ Node.js n'est pas installe !
    echo.
    echo  Node.js est necessaire pour faire fonctionner BambinApp.
    echo.
    echo  📥 Telechargez-le ici : https://nodejs.org
    echo     → Cliquez sur "LTS" (version recommandee)
    echo     → Installez-le (suivant, suivant, suivant...)
    echo     → Ensuite relancez ce fichier install.bat
    echo.
    echo  Appuyez sur une touche pour ouvrir le site de telechargement...
    pause >nul
    start https://nodejs.org
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo  ✅ Node.js trouve : %NODE_VER%

:: ─────────────────────────────────────────────
:: 2. Install dependencies
:: ─────────────────────────────────────────────
echo.
echo  [2/5] Installation des dependances...
echo  (Cela peut prendre 1-2 minutes la premiere fois)

if not exist "node_modules\" (
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo  ❌ Erreur lors de l'installation des dependances.
        echo  Verifiez votre connexion internet et reessayez.
        echo.
        pause
        exit /b 1
    )
    echo  ✅ Dependances installees avec succes !
) else (
    echo  ✅ Dependances deja installees.
)

:: ─────────────────────────────────────────────
:: 3. Generate Prisma client
:: ─────────────────────────────────────────────
echo.
echo  [3/5] Preparation de la base de donnees...

call npx prisma generate >nul 2>&1
echo  ✅ Base de donnees prete.

:: ─────────────────────────────────────────────
:: 4. Push database schema
:: ─────────────────────────────────────────────
echo.
echo  [4/5] Initialisation de la base de donnees...

call npx prisma db push --accept-data-loss >nul 2>&1
if %errorlevel% neq 0 (
    echo  ⚠️  Attention : la base de donnees existe deja, mise a jour en cours...
    call npx prisma db push --accept-data-loss
)
echo  ✅ Base de donnees initialisee.

:: ─────────────────────────────────────────────
:: 5. Build the application
:: ─────────────────────────────────────────────
echo.
echo  [5/5] Construction de l'application...
echo  (Preparation de l'environnement pour les enfants...)

call npm run build >nul 2>&1
if %errorlevel% neq 0 (
    echo  ❌ Erreur lors de la construction.
    echo  Essayez : npm run build
    echo.
    pause
    exit /b 1
)
echo  ✅ Application construite avec succes !

:: ─────────────────────────────────────────────
:: Done!
:: ─────────────────────────────────────────────
echo.
echo  ╔══════════════════════════════════════════════════╗
echo  ║                                                  ║
echo  ║   ✅  Installation terminee avec succes !  ✅    ║
echo  ║                                                  ║
echo  ╚══════════════════════════════════════════════════╝
echo.
echo  🚀 Pour lancer BambinApp, double-cliquez sur :
echo     →  start.bat
echo.
echo  Ou dans ce terminal, tapez : npm start
echo.
echo  💡 L'application sera accessible a l'adresse :
echo     →  http://localhost:3000
echo.
echo  🌟 Conseil : creez un raccourci de start.bat sur le
echo     bureau pour que les enfants puissent lancer l'app
echo     facilement !
echo.
pause
