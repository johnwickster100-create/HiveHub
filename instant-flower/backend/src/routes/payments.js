'use strict';

const { Router } = require('express');

const router = Router();

let stripe = null;

function getStripe() {
  if (!stripe && process.env.STRIPE_SECRET_KEY) {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  }
  return stripe;
}

// POST /payments/create-intent
router.post('/create-intent', async (req, res) => {
  const { amount, orderId, currency = 'usd' } = req.body;

  if (!amount || typeof amount !== 'number' || amount < 50) {
    return res.status(400).json({ error: 'amount must be a number in cents (min 50)' });
  }

  const s = getStripe();

  // Demo mode — no Stripe key configured
  if (!s) {
    return res.json({
      client_secret: null,
      demo_mode: true,
      message: 'Stripe not configured. Set STRIPE_SECRET_KEY to enable real payments.',
    });
  }

  try {
    const paymentIntent = await s.paymentIntents.create({
      amount,
      currency,
      metadata: { orderId: orderId || '' },
      automatic_payment_methods: { enabled: true },
    });
    res.json({ client_secret: paymentIntent.client_secret });
  } catch (err) {
    console.error('Stripe error:', err.message);
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

module.exports = router;
