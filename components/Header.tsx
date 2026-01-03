import React from 'react';
import { PageView } from '../types';
import { ShieldCheck, Code, Home, Activity, History } from 'lucide-react';

interface HeaderProps {
  currentPage: PageView;
  setPage: (page: PageView) => void;
}

const Header: React.FC<HeaderProps> = ({ currentPage, setPage }) => {
  const navItems = [
    { id: PageView.HOME, label: 'Home', icon: Home },
    { id: PageView.DETECTOR, label: 'Live Detector', icon: Activity },
    { id: PageView.HISTORY, label: 'History', icon: History },
    { id: PageView.DOCS, label: 'Project Code (Python)', icon: Code },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center cursor-pointer" onClick={() => setPage(PageView.HOME)}>
            <div className="bg-primary/10 p-2 rounded-lg">
              <ShieldCheck className="h-8 w-8 text-primary" />
            </div>
            <span className="ml-3 text-xl font-bold text-slate-900 tracking-tight">SpamGuard<span className="text-primary">AI</span></span>
          </div>
          
          <nav className="hidden md:flex space-x-8">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive 
                      ? 'text-primary bg-primary/5' 
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
      
      {/* Mobile Nav Placeholder - Simplified for this demo */}
      <div className="md:hidden flex justify-around border-t py-2 bg-white">
          {navItems.map((item) => (
             <button
               key={item.id}
               onClick={() => setPage(item.id)}
               className={`p-2 ${currentPage === item.id ? 'text-primary' : 'text-slate-400'}`}
             >
               <item.icon className="h-6 w-6" />
             </button>
          ))}
      </div>
    </header>
  );
};

export default Header;