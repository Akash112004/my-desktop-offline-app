import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Inventory from './pages/Inventory';
import Orders from './pages/Orders';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ConflictHandler from './components/ConflictHandler';

export default function App() {
  const [page, setPage] = useState('dashboard');

  function renderPage() {
    switch (page) {
      case 'dashboard':
        return <Dashboard />;
      case 'users':
        return <Users />;
      case 'inventory':
        return <Inventory />;
      case 'orders':
        return <Orders />;
      default:
        return <Dashboard />;
    }
  }

  return (
    <div className="h-screen flex">
      <Sidebar onNav={(p) => setPage(p)} />
      <div className="flex-1 flex flex-col">
        <Topbar title="Desktop Offline App" />
        <div className="p-4 overflow-auto flex-1 bg-gray-50">{renderPage()}</div>
        <ConflictHandler />
      </div>
    </div>
  );
}
