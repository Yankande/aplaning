import React from 'react';
import { Outlet } from 'react-router-dom';

const MinimalLayout: React.FC = () => {
  return (
    <div className="fixed inset-0 min-h-screen w-full h-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 overflow-x-hidden flex flex-col">
      {/* Contenu principal sans header ni footer */}
      <main className="flex-1 w-full flex flex-col">
        <Outlet />
      </main>
    </div>
  );
};

export default MinimalLayout;
