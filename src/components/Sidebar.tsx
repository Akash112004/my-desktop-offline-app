import React from 'react';

export default function Sidebar({ onNav }: { onNav: (page: string) => void }) {
  return (
    <div className="w-56 h-full bg-white border-r">
      <div className="p-4 font-bold">App</div>
      <nav className="p-2">
        <button className="block w-full text-left p-2 hover:bg-gray-100" onClick={() => onNav('dashboard')}>Dashboard</button>
        <button className="block w-full text-left p-2 hover:bg-gray-100" onClick={() => onNav('users')}>Users</button>
        <button className="block w-full text-left p-2 hover:bg-gray-100" onClick={() => onNav('inventory')}>Inventory</button>
        <button className="block w-full text-left p-2 hover:bg-gray-100" onClick={() => onNav('orders')}>Orders</button>
        <button className="block w-full text-left p-2 hover:bg-gray-100" onClick={() => onNav('reports')}>Reports</button>
        <button className="block w-full text-left p-2 hover:bg-gray-100" onClick={() => onNav('settings')}>Settings</button>
      </nav>
    </div>
  );
}
