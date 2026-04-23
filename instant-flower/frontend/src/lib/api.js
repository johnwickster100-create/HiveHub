'use client';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function getProducts({ occasion, lat, lng, sort } = {}) {
  const p = new URLSearchParams();
  if (occasion) p.set('occasion', occasion);
  if (lat)      p.set('lat', lat);
  if (lng)      p.set('lng', lng);
  if (sort)     p.set('sort', sort);
  return apiFetch(`/products?${p}`);
}

export function createOrder(body) {
  return apiFetch('/order', { method: 'POST', body: JSON.stringify(body) });
}

export function getOrder(id) {
  return apiFetch(`/order/${id}`);
}

export function updateOrderStatus(id, status, stripeId) {
  return apiFetch(`/order/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, stripe_payment_intent_id: stripeId }),
  });
}

export function createPaymentIntent(amount, orderId) {
  return apiFetch('/payments/create-intent', {
    method: 'POST',
    body: JSON.stringify({ amount, orderId }),
  });
}

export function getAllOrders() {
  return apiFetch('/order');
}
