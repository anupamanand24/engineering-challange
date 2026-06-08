const express = require('express');
const fs = require('fs');
const fsPromises = require('fs').promises;
const path = require('path');
const { mean } = require('../utils/stats');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let cache = null;

function invalidateCache() {
  cache = null;
}

fs.watchFile(DATA_PATH, { interval: 1000 }, () => {
  invalidateCache();
});

async function computeStats() {
  const raw = await fsPromises.readFile(DATA_PATH, 'utf8');
  const items = JSON.parse(raw);
  return {
    total: items.length,
    averagePrice: items.length ? mean(items.map(item => item.price)) : 0,
  };
}

// GET /api/stats
router.get('/', async (req, res, next) => {
  try {
    if (!cache) {
      cache = await computeStats();
    }
    res.json(cache);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
