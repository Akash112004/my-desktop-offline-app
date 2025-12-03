const axios = require('axios');
const { v4: uuidv4 } = require('uuid');

// Simple CouchDB bulk seed script. Configure via env or defaults.
const COUCH = process.env.COUCHDB_URL || 'http://localhost:5984';
const USER = process.env.COUCHDB_USER || 'admin';
const PASS = process.env.COUCHDB_PASS || 'secret';
const DB = process.env.APP_DB_NAME || 'app_remote_db';

const auth = { auth: { username: USER, password: PASS } };

async function ensureDb() {
  try {
    await axios.put(`${COUCH}/${DB}`, {}, auth);
  } catch (err) {
    // ignore if exists
  }
}

async function bulkInsert(docs) {
  const res = await axios.post(`${COUCH}/${DB}/_bulk_docs`, { docs }, auth);
  return res.data;
}

(async () => {
  console.log('Seeding sample data...');
  await ensureDb();

  const total = 50000;
  const batchSize = 1000;
  for (let i = 0; i < total; i += batchSize) {
    const batch = [];
    for (let j = 0; j < batchSize && i + j < total; j++) {
      const idx = i + j;
      const doc = {
        _id: `item:${uuidv4()}`,
        type: 'inventory_item',
        sku: `ITM${String(idx).padStart(6, '0')}`,
        name: `Item ${idx}`,
        qty: Math.floor(Math.random() * 1000),
        unit_price: parseFloat((Math.random() * 100).toFixed(2)),
        updated_at: new Date().toISOString(),
      };
      batch.push(doc);
    }
    console.log(`Inserting batch ${i} - ${i + batch.length}`);
    await bulkInsert(batch);
  }

  console.log('Seed complete');
})();
