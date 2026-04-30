import React from 'react';

export function AppLayout({ children, user, activeTab, setActiveTab, onLogout }: any) {
  return (
    <div className="bg-[#F7F8F3] text-[#3D4439] min-h-screen flex font-['Inter',sans-serif]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E2E6D8] p-6 flex flex-col gap-8 sticky top-0 h-screen">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 bg-[#7A8B74] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">🌱</span>
          </div>
          <h1 className="font-bold text-lg tracking-tight">MessWise</h1>
        </div>
        
        <nav className="flex flex-col gap-2">
          {[
            { id: 'home', label: 'Home', icon: '🏠' },
            { id: 'rewards', label: 'Rewards', icon: '✨' },
            { id: 'penalty', label: 'Penalty', icon: '⚠️' },
            { id: 'performance', label: 'Performance', icon: '📊' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-colors ${
                activeTab === tab.id 
                ? 'bg-[#F0F2EA] text-[#5A6954]' 
                : 'text-[#7D8574] hover:bg-[#F7F8F3]'
              }`}
            >
              <span className="text-xl">{tab.icon}</span> {tab.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 bg-[#FDFBF7] border border-[#F2D0A4] rounded-3xl">
          <p className="text-xs text-[#8C7B65] uppercase font-bold tracking-wider mb-1">Wallet Balance</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-[#D9826A]">₹{user.walletBalance?.toFixed(2) || '0.00'}</span>
          </div>
          <p className="text-[10px] text-[#A6937C] mt-1">+12 points today</p>
        </div>

        <button 
          onClick={onLogout}
          className="text-xs text-[#A6937C] hover:text-[#D9826A] transition-colors text-left px-4"
        >
          Logout Session
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto">
        <header className="h-20 flex items-center justify-between px-10 border-b border-[#E2E6D8] bg-white sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold">Hello, {user.name.split(' ')[0]}! 👋</h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end text-sm">
              <span className="font-semibold text-[#5A6954]">Student Role</span>
              <span className="text-[#A6937C] text-xs underline">{user.room || 'Room 000'}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#E89F71] flex items-center justify-center text-white font-bold">
              {user.name[0]}
            </div>
          </div>
        </header>

        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
