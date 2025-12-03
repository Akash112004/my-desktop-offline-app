import React, { useEffect, useState } from 'react';
import { initDB, findByType, upsert } from '../db/pouch';
import DataTable from '../components/DataTable';

export default function Orders() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      await initDB();
      const docs = await findByType('transaction');
      setItems(docs);
    })();
  }, []);

  async function addOrder() {
    const id = `txn:${Date.now()}`;
    const doc = { _id: id, type: 'transaction', items: [], total: 0, status: 'pending', created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    await upsert(doc);
    const docs = await findByType('transaction');
    setItems(docs);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Orders</h2>
        <button className="px-3 py-2 bg-blue-600 text-white rounded" onClick={addOrder}>Create Order</button>
      </div>
      <DataTable items={items} />
    </div>
  );
}
