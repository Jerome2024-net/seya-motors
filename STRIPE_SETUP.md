# SEYA Landing Page - Configuration Stripe

## ⚠️ IMPORTANT : Configurez vos clés Stripe

Avant de lancer l'application, vous devez configurer vos clés Stripe dans le fichier `.env` :

### 1. Créer un compte Stripe (si pas déjà fait)
- Allez sur https://stripe.com
- Créez un compte ou connectez-vous

### 2. Récupérer vos clés API
- Allez dans le Dashboard Stripe : https://dashboard.stripe.com/test/apikeys
- Copiez votre **clé secrète** (commence par `sk_test_...`)

### 3. Créer vos produits
- Allez dans Produits : https://dashboard.stripe.com/test/products
- Créez 2 produits :
  - **SEYA Standard** : 1000 € (ou votre devise)
  - **SEYA First Edition** : 2500 € (ou votre devise)
- Pour chaque produit, copiez l'ID du prix (commence par `price_...`)

### 4. Mettre à jour le fichier `.env`

Ouvrez le fichier `.env` et remplacez :

```env
STRIPE_SECRET_KEY=sk_test_votre_cle_secrete_stripe_ici
STRIPE_PRICE_STANDARD=price_id_produit_standard_ici
STRIPE_PRICE_FIRST=price_id_produit_first_edition_ici
PUBLIC_BASE_URL=http://localhost:5173
PORT=3001
```

### 5. Lancer l'application

```bash
# Lancer frontend + backend simultanément
npm start

# OU lancer séparément :
# Terminal 1 : Backend
npm run server

# Terminal 2 : Frontend
npm run dev
```

### 6. Tester le paiement

- Ouvrez http://localhost:5173
- Cliquez sur "Je précommande"
- Remplissez le formulaire
- Utilisez une carte de test Stripe :
  - **Numéro** : 4242 4242 4242 4242
  - **Date** : n'importe quelle date future
  - **CVC** : n'importe quel 3 chiffres

## 🔒 Sécurité

- ⚠️ Ne commitez JAMAIS le fichier `.env` sur Git
- Le fichier `.env` est déjà dans `.gitignore`
- Utilisez uniquement les clés de TEST (`sk_test_...`) pour le développement

## 📝 Webhooks (optionnel)

Pour recevoir les confirmations de paiement :

1. Installez Stripe CLI : https://stripe.com/docs/stripe-cli
2. Connectez-vous : `stripe login`
3. Écoutez les webhooks : `stripe listen --forward-to localhost:3001/api/webhook`
4. Copiez le secret webhook et ajoutez-le dans `.env` :
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

## 🚀 Déploiement en production

Avant de déployer :
1. Remplacez `sk_test_...` par votre clé de production `sk_live_...`
2. Créez les produits en mode production
3. Configurez un vrai webhook sur Stripe Dashboard
4. Changez `PUBLIC_BASE_URL` vers votre domaine réel
