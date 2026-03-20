const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/wines — all wines
router.get('/', (req, res) => {
  try {
    const wines = db.getAllWines().map(parseWine);
    res.json(wines);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch wines' });
  }
});

// GET /api/wines/:id — single wine
router.get('/:id', (req, res) => {
  const wine = db.getWineById(req.params.id);
  if (!wine) return res.status(404).json({ error: 'Wine not found' });
  res.json(parseWine(wine));
});

// POST /api/wines — add wine
router.post('/', (req, res) => {
  try {
    const wine = db.addWine(req.body);
    res.status(201).json(parseWine(wine));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save wine' });
  }
});

// PATCH /api/wines/:id — update notes/rating
router.patch('/:id', (req, res) => {
  const existing = db.getWineById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Wine not found' });

  try {
    const wine = db.updateWine(req.params.id, req.body);
    res.json(parseWine(wine));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update wine' });
  }
});

// DELETE /api/wines/:id — remove wine
router.delete('/:id', (req, res) => {
  const existing = db.getWineById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Wine not found' });

  db.deleteWine(req.params.id);
  res.status(204).end();
});

// Parse DB row (snake_case) → JS object (camelCase), deserialize JSON fields
function parseWine(row) {
  return {
    id: row.id,
    name: row.name,
    producer: row.producer,
    vintage: row.vintage,
    region: row.region,
    country: row.country,
    grapeVariety: row.grape_variety,
    style: row.style,
    tastingNotes: row.tasting_notes,
    foodPairings: parsePairings(row.food_pairings),
    pairingExplanation: row.pairing_explanation,
    beginnerTip: row.beginner_tip,
    imageData: row.image_data,
    notes: row.notes,
    rating: row.rating,
    addedAt: row.added_at,
  };
}

function parsePairings(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try { return JSON.parse(value); } catch { return [value]; }
}

module.exports = router;
