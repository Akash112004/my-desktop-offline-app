import React from 'react';
import { FixedSizeList as List } from 'react-window';

export default function DataTable({ items, rowHeight = 40 }: { items: any[]; rowHeight?: number }) {
  const Row = ({ index, style }: { index: number; style: any }) => {
    const item = items[index];
    return (
      <div style={style} className="px-4 flex items-center border-b bg-white">
        <div className="w-1/3">{item._id}</div>
        <div className="w-1/3">{item.name || item.sku}</div>
        <div className="w-1/3 text-right">{item.qty ?? item.total ?? ''}</div>
      </div>
    );
  };

  return (
    <div className="bg-gray-50 border">
      <List height={400} itemCount={items.length} itemSize={rowHeight} width={'100%'}>
        {Row}
      </List>
    </div>
  );
}
