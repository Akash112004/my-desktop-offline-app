import React, { useEffect, useState } from 'react';
import { db, initDB, findByType, upsert } from '../db/pouch';

export default function Dashboard() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      await initDB();
      const docs = await findByType('user');
      setUsers(docs);
    })();
  }, []);

  async function addUser() {
    const id = `user:${Date.now()}`;
    const doc = { _id: id, type: 'user', name: `User ${Date.now()}`, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    await upsert(doc);
    const docs = await findByType('user');
    setUsers(docs);
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <button className="px-3 py-2 bg-blue-600 text-white rounded" onClick={addUser}>Add User</button>
      <div className="mt-4">
        <h2 className="font-semibold">Users ({users.length})</h2>
        <ul className="mt-2">
          {users.slice(0, 50).map(u => (
            <li key={u._id} className="py-1">{u.name} — {u.email || ''}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
