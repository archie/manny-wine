const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'wines.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS wines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    producer TEXT,
    vintage TEXT,
    region TEXT,
    country TEXT,
    grape_variety TEXT,
    style TEXT CHECK(style IN ('red', 'white', 'rosé', 'sparkling', 'dessert', 'unknown')),
    tasting_notes TEXT,
    food_pairings TEXT,
    pairing_explanation TEXT,
    beginner_tip TEXT,
    image_data TEXT,
    notes TEXT DEFAULT '',
    rating INTEGER CHECK(rating >= 1 AND rating <= 5),
    added_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const db_utils = {
  getAllWines() {
    return db.prepare(`
      SELECT id, name, producer, vintage, region, country, grape_variety,
             style, tasting_notes, food_pairings, pairing_explanation,
             beginner_tip, image_data, notes, rating, added_at
      FROM wines ORDER BY added_at DESC
    `).all();
  },

  getWineById(id) {
    return db.prepare('SELECT * FROM wines WHERE id = ?').get(id);
  },

  addWine(wine) {
    const stmt = db.prepare(`
      INSERT INTO wines (
        name, producer, vintage, region, country, grape_variety,
        style, tasting_notes, food_pairings, pairing_explanation,
        beginner_tip, image_data, notes, rating
      ) VALUES (
        @name, @producer, @vintage, @region, @country, @grapeVariety,
        @style, @tastingNotes, @foodPairings, @pairingExplanation,
        @beginnerTip, @imageData, @notes, @rating
      )
    `);
    const result = stmt.run({
      name: wine.name || 'Unknown Wine',
      producer: wine.producer || null,
      vintage: wine.vintage || null,
      region: wine.region || null,
      country: wine.country || null,
      grapeVariety: wine.grapeVariety || null,
      style: ['red', 'white', 'rosé', 'sparkling', 'dessert'].includes(wine.style)
        ? wine.style : 'unknown',
      tastingNotes: wine.tastingNotes || null,
      foodPairings: Array.isArray(wine.foodPairings)
        ? JSON.stringify(wine.foodPairings) : wine.foodPairings || null,
      pairingExplanation: wine.pairingExplanation || null,
      beginnerTip: wine.beginnerTip || null,
      imageData: wine.imageData || null,
      notes: wine.notes || '',
      rating: wine.rating || null,
    });
    return db_utils.getWineById(result.lastInsertRowid);
  },

  updateWine(id, updates) {
    const allowed = ['notes', 'rating'];
    const fields = Object.keys(updates).filter(k => allowed.includes(k));
    if (fields.length === 0) return db_utils.getWineById(id);

    const setClause = fields.map(f => `${f} = @${f}`).join(', ');
    const params = { id };
    fields.forEach(f => { params[f] = updates[f]; });

    db.prepare(`UPDATE wines SET ${setClause} WHERE id = @id`).run(params);
    return db_utils.getWineById(id);
  },

  deleteWine(id) {
    return db.prepare('DELETE FROM wines WHERE id = ?').run(id);
  },
};

module.exports = db_utils;
