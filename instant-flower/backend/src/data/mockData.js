'use strict';

const florists = [
  { id: 1, name: 'Bloom & Co',          lat: 40.7580, lng: -73.9855, delivery_radius_km: 8,  rating: 4.8, review_count: 312 },
  { id: 2, name: 'Petal Perfect',        lat: 40.6892, lng: -73.9442, delivery_radius_km: 6,  rating: 4.6, review_count: 187 },
  { id: 3, name: 'Rose Garden NYC',      lat: 40.7580, lng: -73.9855, delivery_radius_km: 10, rating: 4.9, review_count: 524 },
  { id: 4, name: 'Floral Dreams',        lat: 40.7459, lng: -74.0042, delivery_radius_km: 5,  rating: 4.5, review_count: 98  },
  { id: 5, name: 'The Garden Florist',   lat: 40.7282, lng: -73.8549, delivery_radius_km: 7,  rating: 4.7, review_count: 203 },
];

// price and delivery_fee are in cents
const products = [
  // ── Romantic ──────────────────────────────────────────────────────────────
  {
    id: 'p1', florist_id: 1,
    title: 'Classic Red Roses',
    description: '12 premium long-stem red roses with delicate baby\'s breath.',
    price: 5499, delivery_fee: 599, delivery_time_min: 45,
    occasions: ['romantic'], popularity_score: 95,
    color: '#f43f5e', emoji: '🌹',
  },
  {
    id: 'p2', florist_id: 3,
    title: 'Scarlet Romance Bundle',
    description: '24 deep red roses wrapped in eucalyptus with a satin ribbon.',
    price: 8999, delivery_fee: 699, delivery_time_min: 60,
    occasions: ['romantic'], popularity_score: 88,
    color: '#dc2626', emoji: '💐',
  },
  {
    id: 'p3', florist_id: 2,
    title: 'Pink Tulip Bliss',
    description: '15 soft pink tulips arranged in a minimalist white hat-box.',
    price: 4299, delivery_fee: 499, delivery_time_min: 30,
    occasions: ['romantic', 'birthday'], popularity_score: 82,
    color: '#ec4899', emoji: '🌷',
  },
  {
    id: 'p4', florist_id: 5,
    title: 'Lavender Dream',
    description: 'Fragrant lavender and white roses — calming and deeply romantic.',
    price: 3999, delivery_fee: 549, delivery_time_min: 40,
    occasions: ['romantic', 'just_because'], popularity_score: 76,
    color: '#8b5cf6', emoji: '💜',
  },

  // ── Apology ───────────────────────────────────────────────────────────────
  {
    id: 'p5', florist_id: 1,
    title: 'White Peace Lilies',
    description: 'Pure white lilies symbolising sincere apology and new beginnings.',
    price: 4899, delivery_fee: 599, delivery_time_min: 35,
    occasions: ['apology'], popularity_score: 79,
    color: '#94a3b8', emoji: '🤍',
  },
  {
    id: 'p6', florist_id: 4,
    title: 'Forgive Me Bouquet',
    description: 'Heartfelt white roses and freesias with a handwritten apology note.',
    price: 5999, delivery_fee: 399, delivery_time_min: 25,
    occasions: ['apology'], popularity_score: 91,
    color: '#f1f5f9', emoji: '🙏',
  },
  {
    id: 'p7', florist_id: 2,
    title: 'Soft Pastel Apology',
    description: 'Gentle blush and cream blooms to say sorry in the softest way.',
    price: 3699, delivery_fee: 499, delivery_time_min: 20,
    occasions: ['apology', 'just_because'], popularity_score: 73,
    color: '#fda4af', emoji: '🌸',
  },

  // ── Birthday ──────────────────────────────────────────────────────────────
  {
    id: 'p8', florist_id: 3,
    title: 'Sunshine Sunflowers',
    description: '10 bright sunflowers bursting with birthday joy.',
    price: 3499, delivery_fee: 699, delivery_time_min: 55,
    occasions: ['birthday'], popularity_score: 93,
    color: '#f59e0b', emoji: '🌻',
  },
  {
    id: 'p9', florist_id: 5,
    title: 'Rainbow Birthday Burst',
    description: 'Vibrant mixed seasonal flowers for the ultimate birthday statement.',
    price: 6499, delivery_fee: 549, delivery_time_min: 45,
    occasions: ['birthday'], popularity_score: 87,
    color: '#f97316', emoji: '🎊',
  },
  {
    id: 'p10', florist_id: 1,
    title: 'Pink Birthday Roses',
    description: '12 gorgeous pink roses with a personalised birthday ribbon.',
    price: 5299, delivery_fee: 599, delivery_time_min: 40,
    occasions: ['birthday', 'romantic'], popularity_score: 84,
    color: '#f472b6', emoji: '🎂',
  },
  {
    id: 'p11', florist_id: 4,
    title: 'Tropical Birthday',
    description: 'Exotic birds of paradise and orchids for a bold birthday look.',
    price: 7999, delivery_fee: 399, delivery_time_min: 30,
    occasions: ['birthday'], popularity_score: 78,
    color: '#10b981', emoji: '🌺',
  },

  // ── Just Because ──────────────────────────────────────────────────────────
  {
    id: 'p12', florist_id: 2,
    title: 'Wild Garden Mix',
    description: 'A natural, garden-fresh mix of seasonal wildflowers.',
    price: 2999, delivery_fee: 499, delivery_time_min: 25,
    occasions: ['just_because'], popularity_score: 80,
    color: '#34d399', emoji: '🌿',
  },
  {
    id: 'p13', florist_id: 5,
    title: 'Yellow Tulip Cheer',
    description: '12 sunny yellow tulips to brighten any ordinary Tuesday.',
    price: 3299, delivery_fee: 549, delivery_time_min: 35,
    occasions: ['just_because', 'birthday'], popularity_score: 72,
    color: '#fbbf24', emoji: '🌼',
  },
  {
    id: 'p14', florist_id: 3,
    title: 'Classic Daisy Bundle',
    description: 'Simple, charming daisies — because you don\'t need a reason.',
    price: 2499, delivery_fee: 699, delivery_time_min: 50,
    occasions: ['just_because'], popularity_score: 68,
    color: '#86efac', emoji: '🌟',
  },
];

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function enrichProduct(p, floristMap) {
  const f = floristMap[p.florist_id];
  return {
    ...p,
    total_price: p.price + p.delivery_fee,
    florist_name: f.name,
    florist_rating: f.rating,
    florist_review_count: f.review_count,
  };
}

function getProducts({ occasion, lat, lng, sort = 'best_value' }) {
  const floristMap = Object.fromEntries(florists.map((f) => [f.id, f]));
  const userLat = parseFloat(lat);
  const userLng = parseFloat(lng);
  const hasLocation = !isNaN(userLat) && !isNaN(userLng);

  let result = products.filter((p) => {
    if (occasion && !p.occasions.includes(occasion)) return false;
    if (hasLocation) {
      const f = floristMap[p.florist_id];
      return haversineKm(userLat, userLng, f.lat, f.lng) <= f.delivery_radius_km;
    }
    return true;
  });

  // If no results with location filter, show all (location may be imprecise in MVP)
  if (result.length === 0 && hasLocation) {
    result = products.filter((p) => !occasion || p.occasions.includes(occasion));
  }

  const enriched = result.map((p) => enrichProduct(p, floristMap));

  if (sort === 'fastest') {
    enriched.sort((a, b) => a.delivery_time_min - b.delivery_time_min);
  } else if (sort === 'popular') {
    enriched.sort((a, b) => b.popularity_score - a.popularity_score);
  } else {
    // best_value: weighted score — lower total price + higher rating is better
    enriched.sort((a, b) => {
      const scoreA = a.total_price / 100 - a.florist_rating * 10;
      const scoreB = b.total_price / 100 - b.florist_rating * 10;
      return scoreA - scoreB;
    });
  }

  return enriched;
}

function getProductById(id) {
  const floristMap = Object.fromEntries(florists.map((f) => [f.id, f]));
  const p = products.find((p) => p.id === id);
  return p ? enrichProduct(p, floristMap) : null;
}

module.exports = { florists, products, getProducts, getProductById };
