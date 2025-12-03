import PouchDB from 'pouchdb-browser';
import PouchFind from 'pouchdb-find';
PouchDB.plugin(PouchFind as any);

const DB_NAME = process.env.POUCH_DB_NAME || 'app_local_db';
export const db = new PouchDB(DB_NAME);
let _syncHandler: any = null;

export async function initDB() {
  try {
    await db.createIndex({ index: { fields: ['type', 'updated_at'] } });
  } catch (err) {
    console.warn('initDB index error', err);
  }
}

export async function upsert(doc: any) {
  try {
    const existing = await db.get(doc._id);
    doc._rev = existing._rev;
    return await db.put(doc);
  } catch (err: any) {
    if (err.status === 404) {
      return await db.put(doc);
    }
    throw err;
  }
}

export async function findByType(type: string, opts = {}) {
  const res = await db.find({ selector: { type }, ...opts });
  return res.docs;
}

export function startSync(remoteUrl: string, auth?: { user: string; pass: string }) {
  const remote = new PouchDB(remoteUrl, { skip_setup: true });
  _syncHandler = db.sync(remote, { live: true, retry: true })
    .on('change', (info: any) => console.log('sync change', info))
    .on('paused', (err: any) => console.log('sync paused', err))
    .on('active', () => console.log('sync active'))
    .on('denied', (err: any) => console.warn('sync denied', err))
    .on('error', (err: any) => console.error('sync error', err));
  return () => _syncHandler && _syncHandler.cancel();
}

export function stopSync() {
  if (_syncHandler) {
    _syncHandler.cancel();
    _syncHandler = null;
  }
}

export default db;
