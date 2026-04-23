# Instant Flower 🌸

Order beautiful flowers from nearby florists in under 60 seconds.

## Tech Stack

| Layer     | Technology                      |
|-----------|---------------------------------|
| Frontend  | Next.js 14 (App Router), Tailwind CSS |
| Backend   | Node.js, Express                |
| Database  | PostgreSQL (in-memory fallback) |
| Payments  | Stripe                          |
| Location  | Browser Geolocation API         |

---

## Project Structure

```
instant-flower/
├── backend/
│   ├── src/
│   │   ├── data/mockData.js      # Mock florists & products
│   │   ├── db/
│   │   │   ├── connection.js     # pg Pool + in-memory fallback
│   │   │   ├── schema.sql        # PostgreSQL schema
│   │   │   └── seed.js           # Seed script
│   │   ├── routes/
│   │   │   ├── products.js       # GET /products
│   │   │   ├── orders.js         # POST /order · GET /order/:id · PATCH /order/:id/status
│   │   │   └── payments.js       # POST /payments/create-intent
│   │   └── index.js              # Express entry point
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── page.js                          # Step 1 — Occasion selector
    │   │   ├── products/page.js                 # Step 2 — Browse & sort flowers
    │   │   ├── order/page.js                    # Step 3 — Delivery details
    │   │   ├── checkout/page.js                 # Step 4 — Stripe payment
    │   │   ├── confirmation/[orderId]/page.js   # Order confirmed
    │   │   └── admin/page.js                    # Admin dashboard
    │   ├── components/
    │   │   ├── StepIndicator.jsx
    │   │   ├── SortTabs.jsx
    │   │   ├── ProductCard.jsx
    │   │   └── CheckoutForm.jsx
    │   └── lib/api.js            # Typed API client
    ├── package.json
    └── .env.local.example
```

---

## Quick Start (No database required)

The backend runs fully in-memory without any database setup — perfect for local development and demos.

### 1. Start the backend

```bash
cd instant-flower/backend
cp .env.example .env        # edit as needed
npm install
npm run dev                 # http://localhost:4000
```

### 2. Start the frontend

```bash
cd instant-flower/frontend
cp .env.local.example .env.local   # edit as needed
npm install
npm run dev                        # http://localhost:3000
```

Open http://localhost:3000 in your browser.

---

## Environment Variables

### Backend `.env`

| Variable              | Default                                          | Description                         |
|-----------------------|--------------------------------------------------|-------------------------------------|
| `PORT`                | `4000`                                           | API server port                     |
| `DATABASE_URL`        | *(unset — uses in-memory fallback)*              | PostgreSQL connection string        |
| `STRIPE_SECRET_KEY`   | *(unset — enables demo mode)*                    | Stripe secret key (sk_test_…)       |
| `FRONTEND_URL`        | `*`                                              | CORS allowed origin                 |

### Frontend `.env.local`

| Variable                            | Default                    | Description                         |
|-------------------------------------|----------------------------|-------------------------------------|
| `NEXT_PUBLIC_API_URL`               | `http://localhost:4000`    | Backend base URL                    |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`| *(unset — demo mode)*      | Stripe publishable key (pk_test_…)  |

---

## PostgreSQL Setup (optional)

If you want persistent order storage:

```bash
createdb instant_flower
psql instant_flower -f backend/src/db/schema.sql
DATABASE_URL=postgresql://localhost/instant_flower npm run seed
```

Then add `DATABASE_URL` to your backend `.env`.

---

## Stripe Setup (optional)

1. Create a free account at https://stripe.com
2. Copy your **test** publishable and secret keys
3. Add `STRIPE_SECRET_KEY` to `backend/.env`
4. Add `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` to `frontend/.env.local`

Without Stripe keys the app runs in **Demo Mode** — payments are simulated and no real charges occur.

Test card number: `4242 4242 4242 4242`, any future expiry, any CVC.

---

## API Reference

### `GET /products`

Returns curated flower products, optionally filtered and sorted.

| Query param | Type   | Example         | Description                                     |
|-------------|--------|-----------------|-------------------------------------------------|
| `occasion`  | string | `romantic`      | `romantic` · `apology` · `birthday` · `just_because` |
| `lat`       | float  | `40.75`         | User latitude (for proximity filtering)        |
| `lng`       | float  | `-73.99`        | User longitude                                 |
| `sort`      | string | `fastest`       | `best_value` (default) · `fastest` · `popular` |

**Response:** array of product objects with florist details merged in.

---

### `POST /order`

Create a new order.

```json
{
  "product_id": "p1",
  "recipient_name": "Jane Doe",
  "delivery_address": "123 Main St, New York, NY 10001",
  "message": "Thinking of you! 💐",
  "occasion": "romantic"
}
```

**Response:** order object with `id`, `status: "pending"`, and full details.

---

### `GET /order/:id`

Fetch a single order by UUID.

---

### `PATCH /order/:id/status`

Update order status after payment confirmation.

```json
{
  "status": "paid",
  "stripe_payment_intent_id": "pi_xxx"
}
```

Valid statuses: `pending` · `paid` · `preparing` · `out_for_delivery` · `delivered` · `cancelled`

---

### `POST /payments/create-intent`

Create a Stripe PaymentIntent.

```json
{ "amount": 6098, "orderId": "uuid" }
```

Returns `{ "client_secret": "pi_xxx_secret_xxx" }` or `{ "demo_mode": true }` if Stripe is not configured.

---

## User Flow (≤ 60 seconds)

```
Home → Select Occasion (5s)
     → Browse & Sort Products (15s)
     → Enter Delivery Details (20s)
     → Pay via Stripe (15s)
     → Confirmation ✓
```

---

## Extending for Production

- **Real florist data**: Replace `src/data/mockData.js` with a database-backed florist registry
- **Address autocomplete**: Integrate Google Places API in the order form
- **Real-time tracking**: Add WebSocket events for order status updates
- **Auth**: Add Clerk or NextAuth for user accounts and order history
- **Webhook**: Add a Stripe webhook handler at `POST /payments/webhook` for reliable payment confirmation
- **Push notifications**: Notify recipients via SMS (Twilio) or push when flowers are delivered
