# 🚀 Guide de déploiement SEYA sur GitHub Pages

## ⚠️ IMPORTANT : Backend requis

GitHub Pages héberge uniquement le **frontend statique**. Pour que Stripe fonctionne, vous devez héberger le backend ailleurs.

## 📋 Étapes de déploiement

### 1. Mettre à jour package.json

Remplacez `VOTRE_USERNAME` par votre nom d'utilisateur GitHub dans `package.json` :
```json
"homepage": "https://VOTRE_USERNAME.github.io/SEYA"
```

### 2. Créer un repository GitHub

1. Allez sur https://github.com/new
2. Nom : **SEYA**
3. Visibilité : Public ou Private
4. Cliquez sur "Create repository"

### 3. Déployer le code

Ouvrez un terminal et exécutez :

```bash
# Initialiser Git (si pas déjà fait)
git init
git add .
git commit -m "Initial commit - SEYA landing page"

# Connecter au repository GitHub
git remote add origin https://github.com/VOTRE_USERNAME/SEYA.git
git branch -M main
git push -u origin main

# Déployer sur GitHub Pages
npm run deploy
```

### 4. Activer GitHub Pages

1. Allez sur votre repository : `https://github.com/VOTRE_USERNAME/SEYA`
2. Cliquez sur **Settings** → **Pages**
3. Source : Sélectionnez la branche **gh-pages**
4. Cliquez sur **Save**

Votre site sera disponible sur : `https://VOTRE_USERNAME.github.io/SEYA/`

## 🖥️ Déployer le backend

### Option recommandée : Vercel (GRATUIT)

1. **Installer Vercel CLI** :
```bash
npm install -g vercel
```

2. **Créer un fichier de configuration Vercel** :
Créez `vercel.json` à la racine :
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "server.js"
    }
  ],
  "env": {
    "STRIPE_SECRET_KEY": "@stripe-secret-key",
    "STRIPE_PRICE_STANDARD": "@stripe-price-standard",
    "STRIPE_PRICE_FIRST": "@stripe-price-first",
    "PUBLIC_BASE_URL": "@public-base-url"
  }
}
```

3. **Déployer** :
```bash
vercel
```

4. **Ajouter les variables d'environnement** sur Vercel :
   - Allez sur https://vercel.com/dashboard
   - Sélectionnez votre projet
   - Settings → Environment Variables
   - Ajoutez vos clés Stripe

5. **Mettre à jour le frontend** :
Dans `landing_page_precommande_seya.jsx`, changez :
```javascript
const CHECKOUT_ENDPOINT = "https://votre-projet.vercel.app/api/checkout";
```

### Autres options backend

- **Render** : https://render.com (gratuit)
- **Railway** : https://railway.app
- **Heroku** : https://heroku.com

## 🔄 Mises à jour

Pour mettre à jour le site après modifications :

```bash
git add .
git commit -m "Votre message de commit"
git push
npm run deploy
```

## ✅ Vérification

Une fois déployé, testez :
1. Le site s'affiche correctement
2. Le formulaire de précommande fonctionne
3. La redirection vers Stripe Checkout fonctionne

## 🆘 Problèmes courants

**Images ne s'affichent pas** :
- Vérifiez que `base: '/SEYA/'` est dans `vite.config.js`

**Paiement ne fonctionne pas** :
- Vérifiez que le backend est déployé et accessible
- Vérifiez l'URL dans `CHECKOUT_ENDPOINT`
- Vérifiez les variables d'environnement sur Vercel

**404 sur GitHub Pages** :
- Attendez 5-10 minutes après le déploiement
- Vérifiez que la branche `gh-pages` existe
- Vérifiez les settings GitHub Pages
