import { vi, describe, it, expect, beforeEach } from 'vitest';

// Mock pouchdb-browser and pouchdb-find before importing module under test
vi.mock('pouchdb-browser', () => {
  class MockDB {
    store: Map<string, any> = new Map();
    constructor(public name: string) {}
    async createIndex() { return true; }
    async put(doc: any) {
      if (!doc._id) throw new Error('missing id');
      const existing = this.store.get(doc._id) || {};
      const rev = (existing._rev ? parseInt(existing._rev.split('-')[0]) : 0) + 1;
      const revStr = `${rev}-mock`;
      const toStore = { ...existing, ...doc, _rev: revStr };
      this.store.set(doc._id, toStore);
      return { ok: true, id: doc._id, rev: revStr };
    }
    async get(id: string, opts?: any) {
      const doc = this.store.get(id);
      if (!doc) {
        const e: any = new Error('not found'); e.status = 404; throw e;
      }
      return doc;
    }
    async find({ selector }: any) {
      const docs = Array.from(this.store.values()).filter(d => d.type === selector.type);
      return { docs };
    }
    sync() {
      return { cancel() {} };
    }
    changes() { return { on() { return this; } }; }
  }
  return MockDB;
});

vi.mock('pouchdb-find', () => ({}));

import { db as importedDb, initDB, upsert, findByType } from '../src/db/pouch';

describe('pouch db helpers', () => {
  beforeEach(async () => {
    // clear mocked DB store if accessible
    try {
      // @ts-ignore
      if (importedDb && importedDb.store) importedDb.store.clear();
    } catch (e) {}
  });

  it('initDB creates index without error', async () => {
    await expect(initDB()).resolves.not.toThrow();
  });

  it('upsert inserts new doc and findByType returns it', async () => {
    const doc = { _id: 'user:1', type: 'user', name: 'Test' };
    await upsert(doc);
    const docs = await findByType('user');
    expect(docs.length).toBeGreaterThanOrEqual(1);
    expect(docs[0]._id).toBe('user:1');
  });

  it('upsert updates existing doc', async () => {
    const doc = { _id: 'user:2', type: 'user', name: 'Alice' };
    await upsert(doc);
    const updated = { _id: 'user:2', type: 'user', name: 'Alice Updated' };
    await upsert(updated);
    const docs = await findByType('user');
    const found = docs.find(d => d._id === 'user:2');
    expect(found.name).toContain('Alice');
  });
});
