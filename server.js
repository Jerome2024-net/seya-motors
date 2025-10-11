import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialiser Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-06-20',
});

// Middleware
app.use(cors({
  origin: process.env.PUBLIC_BASE_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Route de test
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SEYA Backend API is running' });
});

// Route API Stripe Checkout
app.post('/api/checkout', async (req, res) => {
  try {
    const { offer, customer } = req.body;

    // Validation
    if (!customer || !customer.email || !customer.prenom || !customer.nom) {
      return res.status(400).json({ error: 'Informations client manquantes' });
    }

    // Déterminer le prix selon l'offre
    const priceId = offer === 'first' 
      ? process.env.STRIPE_PRICE_FIRST 
      : process.env.STRIPE_PRICE_STANDARD;

    if (!priceId) {
      return res.status(500).json({ error: 'Price ID non configuré' });
    }

    // Créer la session Stripe Checkout
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      customer_email: customer.email,
      metadata: {
        prenom: customer.prenom || '',
        nom: customer.nom || '',
        offre: offer || 'standard',
        source: 'seya-landing',
      },
      success_url: `${process.env.PUBLIC_BASE_URL}/#/paiement?status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.PUBLIC_BASE_URL}/#/paiement?status=cancel`,
    });

    // Retourner l'URL de checkout
    res.json({ checkoutUrl: session.url });

  } catch (error) {
    console.error('Erreur Stripe:', error);
    res.status(500).json({ 
      error: 'Erreur lors de la création de la session de paiement',
      details: error.message 
    });
  }
});

// Webhook Stripe (optionnel, pour confirmer les paiements)
app.post('/api/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return res.status(400).send('Webhook secret non configuré');
  }

  try {
    const event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);

    // Gérer les événements Stripe
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        console.log('✅ Paiement confirmé:', session.id);
        // Ici vous pouvez sauvegarder la commande dans une base de données
        break;
      
      case 'payment_intent.succeeded':
        console.log('✅ Paiement réussi');
        break;

      default:
        console.log(`Event non géré: ${event.type}`);
    }

    res.json({ received: true });
  } catch (err) {
    console.error('Erreur webhook:', err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
  }
});

// Démarrer le serveur
app.listen(PORT, () => {
  console.log(`🚀 SEYA Backend running on http://localhost:${PORT}`);
  console.log(`📝 Frontend URL: ${process.env.PUBLIC_BASE_URL}`);
  console.log(`✅ Stripe configuré avec mode: ${process.env.STRIPE_SECRET_KEY?.startsWith('sk_test') ? 'TEST' : 'PRODUCTION'}`);
});
