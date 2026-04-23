#!/usr/bin/env node
'use strict';

require('dotenv').config();
const { getPool } = require('./connection');
const { florists, products } = require('../data/mockData');

async function seed() {
  const pool = getPool();
  if (!pool) {
    console.error('DATABASE_URL not set. Skipping seed.');
    process.exit(1);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Schema
    const schema = require('fs').readFileSync(require('path').join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schema);

    // Florists
    for (const f of florists) {
      await client.query(
        `INSERT INTO florists (id, name, lat, lng, delivery_radius_km, rating, review_count)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT (id) DO UPDATE SET
           name=EXCLUDED.name, lat=EXCLUDED.lat, lng=EXCLUDED.lng,
           delivery_radius_km=EXCLUDED.delivery_radius_km,
           rating=EXCLUDED.rating, review_count=EXCLUDED.review_count`,
        [f.id, f.name, f.lat, f.lng, f.delivery_radius_km, f.rating, f.review_count],
      );
    }

    // Products
    for (const p of products) {
      await client.query(
        `INSERT INTO products (id, florist_id, title, description, price, delivery_fee,
           delivery_time_min, occasions, popularity_score, color, emoji)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (id) DO UPDATE SET
           title=EXCLUDED.title, description=EXCLUDED.description, price=EXCLUDED.price,
           delivery_fee=EXCLUDED.delivery_fee, delivery_time_min=EXCLUDED.delivery_time_min,
           occasions=EXCLUDED.occasions, popularity_score=EXCLUDED.popularity_score,
           color=EXCLUDED.color, emoji=EXCLUDED.emoji`,
        [
          p.id, p.florist_id, p.title, p.description, p.price, p.delivery_fee,
          p.delivery_time_min, p.occasions, p.popularity_score, p.color, p.emoji,
        ],
      );
    }

    await client.query('COMMIT');
    console.log(`Seeded ${florists.length} florists and ${products.length} products.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
