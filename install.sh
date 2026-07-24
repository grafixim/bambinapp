#!/bin/bash

# ═══════════════════════════════════════════════════
#  🧒 BambinApp - Script d'installation
#  L'univers tech des tout petits
# ═══════════════════════════════════════════════════

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color
BOLD='\033[1m'

echo ""
echo -e "${CYAN}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║                                                  ║${NC}"
echo -e "${CYAN}║     🧒  B A M B I N A P P  -  Installation 🧒  ║${NC}"
echo -e "${CYAN}║                                                  ║${NC}"
echo -e "${CYAN}║     L'univers tech des tout petits              ║${NC}"
echo -e "${CYAN}║                                                  ║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════╝${NC}"
echo ""

# ─────────────────────────────────────────────
# Helper function
# ─────────────────────────────────────────────
check_command() {
    if command -v "$1" >/dev/null 2>&1; then
        return 0
    fi
    return 1
}

# ─────────────────────────────────────────────
# 1. Check Node.js / Bun
# ─────────────────────────────────────────────
echo -e "${BLUE}[1/5]${NC} Verification de l'environnement..."

if check_command node; then
    NODE_VER=$(node -v)
    echo -e "  ✅ Node.js trouve : ${GREEN}${NODE_VER}${NC}"
    PKG_MANAGER="npm"
elif check_command bun; then
    BUN_VER=$(bun -v)
    echo -e "  ✅ Bun trouve : ${GREEN}${BUN_VER}${NC}"
    PKG_MANAGER="bun"
else
    echo ""
    echo -e "  ${RED}❌ Node.js n'est pas installe !${NC}"
    echo ""
    echo "  Node.js est necessaire pour faire fonctionner BambinApp."
    echo ""
    echo "  📥 Installez-le avec l'une de ces methodes :"
    echo ""
    echo "  ${BOLD}Mac${NC} (via Homebrew) :"
    echo "     brew install node"
    echo ""
    echo "  ${BOLD}Ubuntu / Debian${NC} :"
    echo "     sudo apt update && sudo apt install -y nodejs npm"
    echo ""
    echo "  ${BOLD}Ou telechargez${NC} : https://nodejs.org"
    echo ""
    echo -e "  ${BOLD}Alternative${NC} : installer Bun (plus rapide)"
    echo "     curl -fsSL https://bun.sh/install | bash"
    echo ""
    exit 1
fi

# ─────────────────────────────────────────────
# 2. Install dependencies
# ─────────────────────────────────────────────
echo ""
echo -e "${BLUE}[2/5]${NC} Installation des dependances..."
echo "  (Cela peut prendre 1-2 minutes la premiere fois)"

if [ ! -d "node_modules" ]; then
    $PKG_MANAGER install
    echo -e "  ✅ Dependantes installees avec succes !"
else
    echo -e "  ✅ Dependances deja installees."
fi

# ─────────────────────────────────────────────
# 3. Generate Prisma client
# ─────────────────────────────────────────────
echo ""
echo -e "${BLUE}[3/5]${NC} Preparation de la base de donnees..."

$PKG_MANAGER run db:generate 2>/dev/null || npx prisma generate
echo -e "  ✅ Base de donnees prete."

# ─────────────────────────────────────────────
# 4. Push database schema
# ─────────────────────────────────────────────
echo ""
echo -e "${BLUE}[4/5]${NC} Initialisation de la base de donnees..."

$PKG_MANAGER run db:push 2>/dev/null || npx prisma db push --accept-data-loss
echo -e "  ✅ Base de donnees initialisee."

# ─────────────────────────────────────────────
# 5. Build the application
# ─────────────────────────────────────────────
echo ""
echo -e "${BLUE}[5/5]${NC} Construction de l'application..."
echo "  (Preparation de l'environnement pour les enfants...)"

$PKG_MANAGER run build 2>/dev/null
echo -e "  ✅ Application construite avec succes !"

# ─────────────────────────────────────────────
# Done!
# ─────────────────────────────────────────────
echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                                                  ║${NC}"
echo -e "${GREEN}║   ✅  Installation terminee avec succes !  ✅    ║${NC}"
echo -e "${GREEN}║                                                  ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  🚀 Pour lancer BambinApp, tapez :"
echo -e "     ${BOLD}./start.sh${NC}"
echo ""
echo -e "  💡 L'application sera accessible a l'adresse :"
echo -e "     ${BOLD}http://localhost:3000${NC}"
echo ""
echo -e "  🌟 Conseil : creez un raccourci de start.sh sur le bureau"
echo "     pour que les enfants puissent lancer l'app facilement !"
echo ""
