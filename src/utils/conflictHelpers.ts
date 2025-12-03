import db from '../db/pouch';
import { v4 as uuidv4 } from 'uuid';

function isObject(v: any) {
  return v && typeof v === 'object' && !Array.isArray(v);
}

function mergeMapsByLatest(revs: any[]) {
  // revs: array of docs with updated_at
  const result: any = {};
  for (const doc of revs) {
    for (const key of Object.keys(doc)) {
      if (['_id', '_rev'].includes(key)) continue;
      if (!(key in result)) {
        result[key] = doc[key];
      } else {
        // if both are objects, merge recursively
        if (isObject(result[key]) && isObject(doc[key])) {
          result[key] = { ...result[key], ...doc[key] };
        } else if (Array.isArray(result[key]) && Array.isArray(doc[key])) {
          // union arrays by stringified item
          const seen = new Set(result[key].map((x: any) => JSON.stringify(x)));
          for (const it of doc[key]) {
            const s = JSON.stringify(it);
            if (!seen.has(s)) {
              result[key].push(it);
              seen.add(s);
            }
          }
        } else {
          // pick value from doc if its updated_at is newer
          const aTime = new Date(result.updated_at || 0).getTime();
          const bTime = new Date(doc.updated_at || 0).getTime();
          if (bTime >= aTime) result[key] = doc[key];
        }
      }
    }
  }
  return result;
}

export async function fetchRevisions(docId: string, conflicts: string[]) {
  const revDocs: any[] = [];
  try {
    // include current winning revision
    const win = await db.get(docId);
    revDocs.push(win);
  } catch (err) {
    // ignore
  }
  for (const rev of conflicts || []) {
    try {
      const d = await db.get(docId, { rev });
      revDocs.push(d);
    } catch (err) {
      console.warn('failed fetch rev', rev, err);
    }
  }
  return revDocs;
}

export async function autoMergeAndResolve(doc: any) {
  const conflicts = doc._conflicts || [];
  const revs = await fetchRevisions(doc._id, conflicts);
  if (revs.length === 0) throw new Error('no revisions to merge');

  const mergedFields = mergeMapsByLatest(revs);
  const mergedDoc: any = { ...revs[0], ...mergedFields };
  delete mergedDoc._rev;
  // write merged doc as new revision
  const putRes = await db.put(mergedDoc);

  // record conflict event
  const conflictEvent = {
    _id: `conflict:${uuidv4()}`,
    doc_id: doc._id,
    revs: conflicts,
    detected_at: new Date().toISOString(),
  };
  try {
    await db.put(conflictEvent);
  } catch (e) {
    // ignore
  }

  // delete losing revs if any (attempt)
  for (const r of conflicts) {
    try {
      const losing = await db.get(doc._id, { rev: r });
      await db.remove(losing._id, losing._rev);
    } catch (err) {
      // ignore removal errors
    }
  }

  return putRes;
}
