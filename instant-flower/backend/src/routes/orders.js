'use strict';

const { Router } = require('express');
const { v4: uuidv4 } = require('uuid');
const { getPool, memOrders } = require('../db/connection');
const { getProductById } = require('../data/mockData');

const router = Router();

async function dbCreateOrder(pool, order) {
  const res = await pool.query(
    `INSERT INTO orders
       (id, product_id, product_title, florist_name, total_amount,
        recipient_name, delivery_address, message, occasion, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending') RETURNING *`,
    [
      order.id, order.product_id, order.product_title, order.florist_name,
      order.total_amount, order.recipient_name, order.delivery_address,
      order.message || null, order.occasion,
    ],
  );
  return res.rows[0];
}

async function dbGetOrder(pool, id) {
  const res = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
  return res.rows[0] || null;
}

async function dbGetAllOrders(pool) {
  const res = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
  return res.rows;
}

async function dbUpdateStatus(pool, id, status, paymentIntentId) {
  const res = await pool.query(
    `UPDATE orders SET status=$1, stripe_payment_intent_id=$2 WHERE id=$3 RETURNING *`,
    [status, paymentIntentId || null, id],
  );
  return res.rows[0] || null;
}

// POST /order
router.post('/', async (req, res) => {
  const { product_id, recipient_name, delivery_address, message, occasion } = req.body;

  if (!product_id || !recipient_name || !delivery_address || !occasion) {
    return res.status(400).json({ error: 'product_id, recipient_name, delivery_address and occasion are required' });
  }

  const product = getProductById(product_id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const order = {
    id: uuidv4(),
    product_id,
    product_title: product.title,
    florist_name: product.florist_name,
    total_amount: product.total_price,
    recipient_name,
    delivery_address,
    message: message || null,
    occasion,
    status: 'pending',
    created_at: new Date().toISOString(),
    stripe_payment_intent_id: null,
    delivery_time_min: product.delivery_time_min,
    emoji: product.emoji,
    color: product.color,
  };

  const pool = getPool();
  try {
    const saved = pool ? await dbCreateOrder(pool, order) : null;
    if (!saved) {
      memOrders.set(order.id, order);
    }
    res.status(201).json(saved || order);
  } catch (err) {
    console.error('createOrder error:', err.message);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// GET /order/:id
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const pool = getPool();
  try {
    const order = pool ? await dbGetOrder(pool, id) : memOrders.get(id) || null;
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    console.error('getOrder error:', err.message);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// PATCH /order/:id/status  (used after payment confirmation)
router.patch('/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, stripe_payment_intent_id } = req.body;

  const validStatuses = ['pending', 'paid', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${validStatuses.join(', ')}` });
  }

  const pool = getPool();
  try {
    let updated;
    if (pool) {
      updated = await dbUpdateStatus(pool, id, status, stripe_payment_intent_id);
    } else {
      const order = memOrders.get(id);
      if (order) {
        order.status = status;
        order.stripe_payment_intent_id = stripe_payment_intent_id || order.stripe_payment_intent_id;
        memOrders.set(id, order);
        updated = order;
      }
    }
    if (!updated) return res.status(404).json({ error: 'Order not found' });
    res.json(updated);
  } catch (err) {
    console.error('updateStatus error:', err.message);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// GET /order  — for admin
router.get('/', async (req, res) => {
  const pool = getPool();
  try {
    const orders = pool
      ? await dbGetAllOrders(pool)
      : [...memOrders.values()].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(orders);
  } catch (err) {
    console.error('getAllOrders error:', err.message);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

module.exports = router;
