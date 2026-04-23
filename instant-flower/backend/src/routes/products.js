'use strict';

const { Router } = require('express');
const { getProducts, getProductById } = require('../data/mockData');

const router = Router();

// GET /products?occasion=romantic&lat=40.75&lng=-73.99&sort=best_value
router.get('/', (req, res) => {
  const { occasion, lat, lng, sort } = req.query;

  const validOccasions = ['romantic', 'apology', 'birthday', 'just_because'];
  if (occasion && !validOccasions.includes(occasion)) {
    return res.status(400).json({ error: `occasion must be one of: ${validOccasions.join(', ')}` });
  }

  const validSorts = ['best_value', 'fastest', 'popular'];
  if (sort && !validSorts.includes(sort)) {
    return res.status(400).json({ error: `sort must be one of: ${validSorts.join(', ')}` });
  }

  const products = getProducts({ occasion, lat, lng, sort: sort || 'best_value' });
  res.json(products);
});

// GET /products/:id
router.get('/:id', (req, res) => {
  const product = getProductById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

module.exports = router;
