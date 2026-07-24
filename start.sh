#!/bin/bash

# ═══════════════════════════════════════════════════
#  🧒 BambinApp - Script de lancement
# ═══════════════════════════════════════════════════

echo ""
echo -e "\033[0;36m╔══════════════════════════════════════════════════╗\033[0m"
echo -e "\033[0;36m║                                                  ║\033[0m"
echo -e "\033[0;36m║   🧒  B A M B I N A P P  est en cours...  🧒    ║\033[0m"
echo -e "\033[0;36m║                                                  ║\033[0m"
echo -e "\033[0;36m╚══════════════════════════════════════════════════╝\033[0m"
echo ""
echo "  🖥️  Ouverture de l'application..."
echo "  📖  Des que vous voyez \"Ready\" ci-dessous,"
echo "      ouvrez votre navigateur a l'adresse :"
echo ""
echo "  ═══════════════════════════════════════════════════"
echo "     👉  http://localhost:3000  👈"
echo "  ═══════════════════════════════════════════════════"
echo ""
echo "  ⚠️  Ne fermez PAS ce terminal tant que vous jouez !"
echo "      Pour arreter l'application, fermez ce terminal"
echo "      ou appuyez sur Ctrl+C."
echo ""

# Determine package manager
if command -v bun >/dev/null 2>&1; then
    PKG="bun"
elif command -v npm >/dev/null 2>&1; then
    PKG="npm"
else
    echo "❌ npm ou bun est requis. Lancez d'abord install.sh"
    exit 1
fi

# Open browser after 3 seconds
(sleep 3 && open "http://localhost:3000" 2>/dev/null || xdg-open "http://localhost:3000" 2>/dev/null || echo "👉 Ouvrez manuellement : http://localhost:3000") &

# Start the app
$PKG start
