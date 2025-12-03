import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../src/db/pouch', () => {
  const store: any = new Map();
  return {
    __esModule: true,
    default: {
      store,
      async get(id: string, opts?: any) {
        const key = opts && opts.rev ? `${id}::${opts.rev}` : id;
        const v = store.get(key) || store.get(id);
        if (!v) {
          const e: any = new Error('not found'); e.status = 404; throw e;
        }
        return v;
      },
      async put(doc: any) {
        // simulate storing by id
        const existing = store.get(doc._id) || {};
        const rev = (existing._rev ? parseInt(existing._rev.split('-')[0]) : 0) + 1;
        const revStr = `${rev}-mock`;
        const toStore = { ...existing, ...doc, _rev: revStr };
        store.set(doc._id, toStore);
        return { ok: true, id: doc._id, rev: revStr };
      },
      async remove(id: string, rev: string) {
        store.delete(id);
        return { ok: true };
      }
    }
  };
});

import { fetchRevisions, autoMergeAndResolve } from '../src/utils/conflictHelpers';
import db from '../src/db/pouch';

describe('conflictHelpers', () => {
  beforeEach(() => {
    // clear mocked store
    // @ts-ignore
    if (db && db.store) db.store.clear();
  });

  it('fetchRevisions returns existing and conflicting revs', async () => {
    // prepare store
    // @ts-ignore
    db.store.set('doc1', { _id: 'doc1', _rev: '1-m', type: 'item', value: 'a', updated_at: '2020-01-01T00:00:00Z' });
    // @ts-ignore
    db.store.set('doc1::2-m', { _id: 'doc1', _rev: '2-m', type: 'item', value: 'b', updated_at: '2021-01-01T00:00:00Z' });

    const revs = await fetchRevisions('doc1', ['2-m']);
    expect(revs.length).toBeGreaterThanOrEqual(2);
  });

  it('autoMergeAndResolve merges by latest updated_at and records conflict', async () => {
    // @ts-ignore
    db.store.set('doc2', { _id: 'doc2', _rev: '1-m', type: 'item', name: 'Old', updated_at: '2020-01-01T00:00:00Z' });
    // conflicting rev as separate rev key
    // @ts-ignore
    db.store.set('doc2::2-m', { _id: 'doc2', _rev: '2-m', type: 'item', name: 'New', updated_at: '2022-01-01T00:00:00Z' });

    const doc = { _id: 'doc2', _conflicts: ['2-m'] };
    const res = await autoMergeAndResolve(doc);
    expect(res.ok).toBeTruthy();
    // verify merged stored
    // @ts-ignore
    const merged = db.store.get('doc2');
    expect(merged.name).toBe('New');
    // conflict event recorded
    // find any key starting with conflict:
    // @ts-ignore
    const found = Array.from(db.store.keys()).some(k => String(k).startsWith('conflict:'));
    expect(found).toBeTruthy();
  });
});
