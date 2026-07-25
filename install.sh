#!/bin/bash

# ═══════════════════════════════════════════════════
#  BambinApp - Script d'installation
#  L'univers tech des tout petits
# ═══════════════════════════════════════════════════

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

echo ""
echo -e "${CYAN}====================================================${NC}"
echo -e "${CYAN}${BOLD}${NC}"
echo -e "${CYAN}${BOLD}     B A M B I N A P P  -  Installation${NC}"
echo -e "${CYAN}${BOLD}${NC}"
echo -e "${CYAN}     L'univers tech des tout petits${NC}"
echo -e "${CYAN}${BOLD}${NC}"
echo -e "${CYAN}====================================================${NC}"
echo ""

# ─────────────────────────────────────────────
# Helper
# ─────────────────────────────────────────────
check_command() {
    command -v "$1" >/dev/null 2>&1
}

# ─────────────────────────────────────────────
# 1. Check Node.js
# ─────────────────────────────────────────────
echo -e "${BLUE}[1/5]${NC} Verification de l'environnement..."

if check_command node; then
    NODE_VER=$(node -v)
    NODE_MAJOR=$(echo "$NODE_VER" | sed 's/v//' | cut -d. -f1)
    echo -e "  [OK] Node.js trouve : ${GREEN}${NODE_VER}${NC}"

    if [ "$NODE_MAJOR" -lt 18 ]; then
        echo ""
        echo -e "  ${RED}X  Votre version de Node.js est trop ancienne : ${NODE_VER}${NC}"
        echo -e "  BambinApp necessite Node.js 18 ou superieur."
        echo ""
        echo -e "  Telechargez la derniere version : ${BOLD}https://nodejs.org${NC}"
        exit 1
    fi

    if check_command npm; then
        PKG_MANAGER="npm"
    else
        echo -e "  ${RED}X  npm n'est pas trouve.${NC}"
        exit 1
    fi
elif check_command bun; then
    BUN_VER=$(bun -v)
    echo -e "  [OK] Bun trouve : ${GREEN}${BUN_VER}${NC}"
    PKG_MANAGER="bun"
else
    echo ""
    echo -e "  ${RED}X  Node.js n'est pas installe !${NC}"
    echo ""
    echo "  Node.js est necessaire pour faire fonctionner BambinApp."
    echo ""
    echo -e "  Telechargez : ${BOLD}https://nodejs.org${NC}"
    echo ""
    echo "  ${BOLD}Mac${BOLD} (via Homebrew) :"
    echo "     brew install node"
    echo ""
    echo "  ${BOLD}Ubuntu / Debian${BOLD} :"
    echo "     sudo apt update ^&^& sudo apt install -y nodejs npm"
    echo ""
    echo -e "  Alternative : installer Bun (plus rapide)"
    echo "     curl -fsSL https://bun.sh/install ^| bash"
    echo ""
    exit 1
fi

# ─────────────────────────────────────────────
# 2. Install dependencies
# ─────────────────────────────────────────────
echo ""
echo -e "${BLUE}[2/5]${NC} Installation des dependances..."
echo "  (Cela peut prendre 1 a 2 minutes la premiere fois)"

if [ ! -d "node_modules" ]; then
    $PKG_MANAGER install
    if [ $? -ne 0 ]; then
        echo ""
        echo -e "  ${RED}X  Erreur lors de l'installation des dependances.${NC}"
        echo "  Verifiez votre connexion internet et reessayez."
        exit 1
    fi
    echo -e "  [OK] Dependances installees avec succes !"
else
    echo -e "  [OK] Dependances deja installees."
fi

# ─────────────────────────────────────────────
# 3. Generate Prisma client
# ─────────────────────────────────────────────
echo ""
echo -e "${BLUE}[3/5]${NC} Preparation de la base de donnees..."

npx prisma generate
if [ $? -ne 0 ]; then
    echo ""
    echo -e "  ${RED}X  Erreur lors de la generation de Prisma.${NC}"
    exit 1
fi
echo -e "  [OK] Client Prisma genere."

# ─────────────────────────────────────────────
# 4. Push database schema
# ─────────────────────────────────────────────
echo ""
echo -e "${BLUE}[4/5]${NC} Initialisation de la base de donnees..."

npx prisma db push --accept-data-loss
if [ $? -ne 0 ]; then
    echo -e "  ${YELLOW}!  Attention : la base de donnees existe deja.${NC}"
    echo -e "     Mise a jour en cours..."
    npx prisma db push --accept-data-loss
    if [ $? -ne 0 ]; then
        echo ""
        echo -e "  ${RED}X  Erreur lors de la mise a jour de la base de donnees.${NC}"
        exit 1
    fi
fi
echo -e "  [OK] Base de donnees initialisee."

# ─────────────────────────────────────────────
# 5. Build the application
# ─────────────────────────────────────────────
echo ""
echo -e "${BLUE}[5/5]${NC} Construction de l'application..."
echo "  (Preparation de l'environnement pour les enfants...)"

$PKG_MANAGER run build
if [ $? -ne 0 ]; then
    echo ""
    echo -e "  ${RED}X  Erreur lors de la construction de l'application.${NC}"
    echo -e "  Essayez : ${BOLD}$PKG_MANAGER run build${NC}"
    exit 1
fi
echo -e "  [OK] Application construite avec succes !"

# ─────────────────────────────────────────────
# Done!
# ─────────────────────────────────────────────
echo ""
echo -e "${GREEN}====================================================${NC}"
echo -e "${GREEN}${BOLD}${NC}"
echo -e "${GREEN}${BOLD}   [OK]  Installation terminee avec succes !${NC}"
echo -e "${GREEN}${BOLD}${NC}"
echo -e "${GREEN}====================================================${NC}"
echo ""
echo -e "  Pour lancer BambinApp, tapez :"
echo -e "     ${BOLD}./start.sh${NC}"
echo ""
echo -e "  L'application sera accessible a l'adresse :"
echo -e "     ${BOLD}http://localhost:3000${NC}"
echo ""
echo -e "  Conseil : creez un raccourci de start.sh sur le bureau"
echo "  pour que les enfants puissent lancer l'app facilement !"
echo ""
