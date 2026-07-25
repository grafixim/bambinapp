#!/bin/bash

# ═══════════════════════════════════════════════════
#  BambinApp - Script de lancement
# ═══════════════════════════════════════════════════

# Colors
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'
YELLOW='\033[1;33m'

echo ""
echo -e "${CYAN}====================================================${NC}"
echo -e "${CYAN}${BOLD}${NC}"
echo -e "${CYAN}${BOLD}     B A M B I N A P P  est en cours...${NC}"
echo -e "${CYAN}${BOLD}${NC}"
echo -e "${CYAN}====================================================${NC}"
echo ""
echo "  Ouverture de l'application..."
echo "  Des que vous voyez \"Ready\" ci-dessous,"
echo "  ouvrez votre navigateur a l'adresse :"
echo ""
echo "  ===================================================="
echo "     ==  http://localhost:3000  =="
echo "  ===================================================="
echo ""
echo -e "  ${YELLOW}ATTENTION${NC} : Ne fermez PAS ce terminal tant que vous jouez !"
echo "  Pour arreter l'application, appuyez sur Ctrl+C."
echo ""

# Determine how to open browser
open_browser() {
    if [ "$(uname)" = "Darwin" ]; then
        open "http://localhost:3000" 2>/dev/null &
    elif [ "$(uname)" = "Linux" ]; then
        xdg-open "http://localhost:3000" 2>/dev/null &
    else
        echo "  Ouvrez manuellement : http://localhost:3000"
    fi
}

# Open browser after 5 seconds in background
(sleep 5 && open_browser) &

# Determine package manager
if command -v bun >/dev/null 2>&1; then
    PKG="bun"
elif command -v npm >/dev/null 2>&1; then
    PKG="npm"
else
    echo "X  npm ou bun est requis. Lancez d'abord install.sh"
    exit 1
fi

# Start the application
npx next start -p 3000

# If the server stops
echo ""
echo "  L'application s'est arretee."
echo "  Pour relancer, tapez : ./start.sh"
echo ""
