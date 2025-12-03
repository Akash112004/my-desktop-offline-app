import React, { useEffect, useState } from 'react';
import syncService from '../services/syncService';
import ConflictModal from './ConflictModal';
import { autoMergeAndResolve, fetchRevisions } from '../utils/conflictHelpers';

export default function ConflictHandler() {
  const [conflictDoc, setConflictDoc] = useState<any>(null);
  const [revs, setRevs] = useState<any[]>([]);

  useEffect(() => {
    const onConflict = async (doc: any) => {
      setConflictDoc(doc);
      const revDocs = await fetchRevisions(doc._id, doc._conflicts || []);
      setRevs(revDocs);
    };

    syncService.on('conflict', onConflict);
    return () => {
      syncService.off('conflict', onConflict as any);
    };
  }, []);

  async function handleSave(merged: any) {
    try {
      await autoMergeAndResolve(conflictDoc);
    } catch (err) {
      console.error('merge error', err);
    }
    setConflictDoc(null);
    setRevs([]);
  }

  return <ConflictModal conflict={conflictDoc ? { ...conflictDoc, revs } : null} onClose={() => setConflictDoc(null)} onSave={handleSave} />;
}
