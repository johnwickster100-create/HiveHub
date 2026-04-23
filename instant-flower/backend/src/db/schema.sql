-- Instant Flower database schema
-- Run: psql $DATABASE_URL -f src/db/schema.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS florists (
  id              SERIAL PRIMARY KEY,
  name            TEXT NOT NULL,
  lat             DOUBLE PRECISION NOT NULL,
  lng             DOUBLE PRECISION NOT NULL,
  delivery_radius_km INTEGER NOT NULL DEFAULT 5,
  rating          NUMERIC(3, 1) NOT NULL DEFAULT 4.5,
  review_count    INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id              TEXT PRIMARY KEY,
  florist_id      INTEGER NOT NULL REFERENCES florists(id),
  title           TEXT NOT NULL,
  description     TEXT,
  price           INTEGER NOT NULL,       -- cents
  delivery_fee    INTEGER NOT NULL,       -- cents
  delivery_time_min INTEGER NOT NULL,
  occasions       TEXT[] NOT NULL,
  popularity_score INTEGER NOT NULL DEFAULT 50,
  color           TEXT NOT NULL DEFAULT '#f43f5e',
  emoji           TEXT NOT NULL DEFAULT '💐',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id                TEXT NOT NULL,
  product_title             TEXT NOT NULL,
  florist_name              TEXT NOT NULL,
  total_amount              INTEGER NOT NULL,  -- cents
  recipient_name            TEXT NOT NULL,
  delivery_address          TEXT NOT NULL,
  message                   TEXT,
  occasion                  TEXT NOT NULL,
  stripe_payment_intent_id  TEXT,
  status                    TEXT NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('pending','paid','preparing','out_for_delivery','delivered','cancelled')),
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
