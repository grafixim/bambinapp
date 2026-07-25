# 🧒 BambinApp - Guide d'installation

> L'univers tech des tout petits — Plateforme éducative pour enfants de 3 à 12 ans

---

## 📋 Prérequis

| Logiciel | Version | Lien |
|---|---|---|
| **Node.js** | 20+ (LTS recommandé) | [nodejs.org](https://nodejs.org) |

> **Windows** : Téléchargez le fichier `.msi` et installez (suivant, suivant, suivant).
>
> **Mac** : Téléchargez le fichier `.pkg` ou utilisez `brew install node`.
>
> **Linux** : `sudo apt install nodejs npm` ou téléchargez sur [nodejs.org](https://nodejs.org).

---

## 🚀 Installation (une seule fois)

### Windows
1. Double-cliquez sur **`install.bat`**
2. Attendez que l'installation se termine
3. ✅ C'est prêt !

### Mac / Linux
1. Ouvrez un terminal dans le dossier de BambinApp
2. Tapez : `chmod +x install.sh && ./install.sh`
3. ✅ C'est prêt !

---

## 🎮 Lancer l'application

### Windows
- Double-cliquez sur **`start.bat`**
- Le navigateur s'ouvre automatiquement sur **http://localhost:3000**

### Mac / Linux
- Dans le terminal, tapez : **`./start.sh`**
- Le navigateur s'ouvre automatiquement sur **http://localhost:3000**

> ⚠️ **Ne fermez pas** la fenêtre/le terminal tant que les enfants jouent !

---

## 🗂️ Structure du dossier

```
bambinapp/
├── install.bat      ← Installation automatique (Windows)
├── install.sh       ← Installation automatique (Mac/Linux)
├── start.bat        ← Lancer l'application (Windows)
├── start.sh         ← Lancer l'application (Mac/Linux)
├── db/              ← Base de données SQLite (sauvegarder ce dossier !)
├── prisma/          ← Schéma de la base de données
├── src/             ← Code source de l'application
├── public/          ← Images et fichiers statiques
└── package.json     ← Configuration des dépendances
```

---

## 💾 Sauvegarder la progression des enfants

Les données des enfants (profils, scores, progrès) sont stockées dans le fichier :
```
db/custom.db
```

**Pour sauvegarder :** copiez simplement le dossier `db/` sur une clé USB ou un cloud.
**Pour restaurer :** remplacez le dossier `db/` par votre sauvegarde.

---

## 🔧 Dépannage

| Problème | Solution |
|---|---|
| "Node.js n'est pas installé" | Installez Node.js depuis [nodejs.org](https://nodejs.org) |
| "Port 3000 déjà utilisé" | Fermez les autres applications puis relancez |
| "Erreur de base de données" | Supprimez `db/custom.db` et relancez `install.bat` |
| La page ne charge pas | Vérifiez que le navigateur est à `http://localhost:3000` |
| Problème de permissions (Linux/Mac) | Lancez `chmod +x install.sh start.sh` |

---

## 📞 Besoin d'aide ?

En cas de problème :
1. Relancez `install.bat` (ou `install.sh`)
2. Si ça ne marche pas, supprimez le dossier `node_modules/` et relancez l'installation
3. Vérifiez que Node.js est bien installé : `node -v` dans un terminal
