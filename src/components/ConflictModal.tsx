import React from 'react';

export default function ConflictModal({ conflict, onClose, onSave }: { conflict: any; onClose: () => void; onSave: (merged: any) => void }) {
  if (!conflict) return null;
  const opts = conflict._conflicts || [];

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white p-4 w-3/4 max-h-[80vh] overflow-auto">
        <h3 className="font-bold">Conflict detected: {conflict._id}</h3>
        <p className="text-sm text-gray-600">Resolve manually by choosing or merging revisions.</p>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold">Current</h4>
            <pre className="text-xs bg-gray-100 p-2 overflow-auto">{JSON.stringify(conflict, null, 2)}</pre>
          </div>
          <div>
            <h4 className="font-semibold">Conflicting Revs</h4>
            {opts.map((rev: string) => (
              <div key={rev} className="mb-2">
                <code className="text-xs">{rev}</code>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button className="px-3 py-2 bg-gray-200 rounded" onClick={onClose}>Close</button>
          <button className="px-3 py-2 bg-blue-600 text-white rounded" onClick={() => onSave(conflict)}>Save merged</button>
        </div>
      </div>
    </div>
  );
}
