
import React from 'react';
import { AppTab } from '../types';

interface LayoutProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  balance: number;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ activeTab, setActiveTab, balance, children }) => {
  const tabs = [
    { id: AppTab.DASHBOARD, label: 'Dashboard', icon: '🏠' },
    { id: AppTab.TASKS, label: 'Tasks', icon: '🎯' },
    { id: AppTab.LEADERBOARD, label: 'Leaderboard', icon: '🏆' },
    { id: AppTab.HISTORY, label: 'Earnings', icon: '📊' },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 glass-morphism border-r border-slate-800">
        <div className="p-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-yellow-600 bg-clip-text text-transparent">
            CoinQuest
          </h1>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === tab.id 
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
            <p className="text-xs text-slate-500 uppercase font-semibold">Current Balance</p>
            <div className="flex items-center space-x-2 mt-1">
              <span className="text-2xl font-bold text-amber-500">🪙 {balance.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 glass-morphism flex items-center justify-around z-50 border-t border-slate-800 px-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center space-y-1 ${
              activeTab === tab.id ? 'text-amber-500' : 'text-slate-500'
            }`}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="text-[10px] font-medium">{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 scrollbar-hide">
        <header className="sticky top-0 z-40 h-16 glass-morphism border-b border-slate-800 flex items-center justify-between px-4 md:px-8">
          <div className="md:hidden">
             <h1 className="text-xl font-bold bg-gradient-to-r from-amber-400 to-yellow-600 bg-clip-text text-transparent">
              CoinQuest
            </h1>
          </div>
          <div className="hidden md:block">
            <h2 className="text-lg font-medium text-slate-400 capitalize">{activeTab}</h2>
          </div>
          <div className="flex items-center space-x-4">
            <div className="bg-slate-800/50 rounded-full px-4 py-1 border border-slate-700 md:hidden">
              <span className="text-amber-500 font-bold">🪙 {balance}</span>
            </div>
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold border border-white/20">
              JD
            </div>
          </div>
        </header>
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
