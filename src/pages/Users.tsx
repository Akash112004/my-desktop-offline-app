import React, { useEffect, useState } from 'react';
import { initDB, findByType, upsert } from '../db/pouch';
import DataTable from '../components/DataTable';

export default function Users() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      await initDB();
      const docs = await findByType('user');
      setItems(docs);
    })();
  }, []);

  async function add() {
    const id = `user:${Date.now()}`;
    const doc = { _id: id, type: 'user', name: `User ${Date.now()}`, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    await upsert(doc);
    const docs = await findByType('user');
    setItems(docs);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Users</h2>
        <button className="px-3 py-2 bg-blue-600 text-white rounded" onClick={add}>Add User</button>
      </div>
      <DataTable items={items} />
    </div>
  );
}
