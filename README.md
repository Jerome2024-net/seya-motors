# 🚗 SEYA Motors - Landing Page de Précommande

Site web officiel pour la précommande du véhicule électrique SEYA.

## 🌐 Site en ligne

**URL de production** : https://jerome2024-net.github.io/seya-motors/

## 🚀 Technologies

- **Frontend** : React + Vite + Tailwind CSS
- **Animations** : Framer Motion
- **Icons** : Lucide React
- **Paiement** : Stripe Checkout
- **Backend** : Express.js + Stripe API

## 🛠️ Installation

```bash
# Installer les dépendances
npm install

# Lancer le développement (frontend + backend)
npm start

# Ou séparément :
npm run dev      # Frontend uniquement
npm run server   # Backend uniquement
```

## 📦 Build

```bash
npm run build
```

## 🚀 Déploiement

### GitHub Pages (Frontend)
```bash
npm run deploy
```

Le site sera accessible sur : https://jerome2024-net.github.io/seya-motors/

### Backend (Vercel recommandé)
Voir le fichier `DEPLOY.md` pour les instructions détaillées.

## 🔒 Sécurité

- ⚠️ Ne committez JAMAIS le fichier `.env`
- Les clés Stripe sont stockées localement uniquement
- Utilisez des variables d'environnement pour la production

## 📄 License

© 2025 SEYA Motors. Tous droits réservés.
