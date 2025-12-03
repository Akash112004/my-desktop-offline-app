import React from 'react';

export default function Topbar({ title }: { title?: string }) {
  return (
    <div className="h-12 flex items-center justify-between px-4 bg-white border-b">
      <div className="font-semibold">{title || 'Desktop Offline App'}</div>
      <div className="text-sm text-gray-600">v0.1.0</div>
    </div>
  );
}
