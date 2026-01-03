import React, { useState } from 'react';
import Header from './components/Header';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import PythonCode from './pages/PythonCode';
import { PageView } from './types';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageView>(PageView.HOME);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900">
      <Header currentPage={currentPage} setPage={setCurrentPage} />
      
      <main className="flex-grow">
        {currentPage === PageView.HOME && <Home setPage={setCurrentPage} />}
        {currentPage === PageView.DETECTOR && <Dashboard />}
        {currentPage === PageView.HISTORY && <History />}
        {currentPage === PageView.DOCS && <PythonCode />}
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} SpamGuard AI Project.</p>
          <p className="mt-1">Built for Resume/Portfolio Demonstration.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;