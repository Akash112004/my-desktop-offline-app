import React, { useEffect, useState } from 'react';
import { initDB, findByType, upsert } from '../db/pouch';
import DataTable from '../components/DataTable';

export default function Inventory() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      await initDB();
      const docs = await findByType('inventory_item');
      setItems(docs);
    })();
  }, []);

  async function addItem() {
    const id = `item:${Date.now()}`;
    const doc = { _id: id, type: 'inventory_item', sku: `SKU${Date.now()}`, name: `Item ${Date.now()}`, qty: 10, unit_price: 9.99, updated_at: new Date().toISOString() };
    await upsert(doc);
    const docs = await findByType('inventory_item');
    setItems(docs);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Inventory</h2>
        <button className="px-3 py-2 bg-blue-600 text-white rounded" onClick={addItem}>Add Item</button>
      </div>
      <DataTable items={items} />
    </div>
  );
}
