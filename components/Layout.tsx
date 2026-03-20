
import React, { useState } from 'react';
import { UserRole, User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
  onSwitchRole: (role: UserRole) => void;
  currentView: string;
  onNavigate: (view: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout, onSwitchRole, currentView, onNavigate }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const collegeLogo = "p1.jpg";

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <aside className={`bg-slate-900 text-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'} flex flex-col shadow-xl`}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-800 cursor-pointer" onClick={() => onNavigate('dashboard')}>
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center p-1 shadow-lg overflow-hidden shrink-0">
             <img src={collegeLogo} alt="NEC Logo" className="w-full h-full object-contain" />
          </div>
          {isSidebarOpen && (
            <div className="overflow-hidden">
              <h1 className="text-sm font-black tracking-tight leading-none">NEC</h1>
              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-1 whitespace-nowrap">Digital Portal</p>
            </div>
          )}
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-2 overflow-y-auto">
          <SidebarItem icon="fa-chart-line" label="Dashboard" active={currentView === 'dashboard'} isOpen={isSidebarOpen} onClick={() => onNavigate('dashboard')} />
          <SidebarItem icon="fa-users" label="Students" active={currentView === 'students'} isOpen={isSidebarOpen} onClick={() => onNavigate('students')} />
          {user.role === UserRole.ADMIN && <SidebarItem icon="fa-chalkboard-teacher" label="Staff" active={currentView === 'teachers'} isOpen={isSidebarOpen} onClick={() => onNavigate('teachers')} />}
          {user.role === UserRole.ADMIN && <SidebarItem icon="fa-clock-rotate-left" label="Audit Logs" active={currentView === 'audit'} isOpen={isSidebarOpen} onClick={() => onNavigate('audit')} />}
          <SidebarItem icon="fa-file-excel" label="Records" active={currentView === 'records'} isOpen={isSidebarOpen} onClick={() => onNavigate('records')} />
          <SidebarItem icon="fa-people-arrows" label="PTM Portal" active={currentView === 'ptm'} isOpen={isSidebarOpen} onClick={() => onNavigate('ptm')} />
          <SidebarItem icon="fa-rocket" label="Placement" active={currentView === 'placement'} isOpen={isSidebarOpen} onClick={() => onNavigate('placement')} />
          <SidebarItem icon="fa-id-card" label="My Profile" active={currentView === 'profile'} isOpen={isSidebarOpen} onClick={() => onNavigate('profile')} />
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-semibold text-sm overflow-hidden border border-slate-700 shrink-0">
               {user.photoUrl ? <img src={user.photoUrl} className="w-full h-full object-cover" /> : user.name[0]}
             </div>
             {isSidebarOpen && <div className="overflow-hidden"><p className="text-sm font-medium truncate">{user.name}</p><p className="text-[10px] text-slate-500 font-bold uppercase truncate">{user.role}</p></div>}
          </div>
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
            <i className="fa-solid fa-right-from-bracket"></i>
            {isSidebarOpen && <span className="text-xs font-bold uppercase tracking-wider">Logout</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg"><i className={`fa-solid ${isSidebarOpen ? 'fa-indent' : 'fa-outdent'} text-slate-500`}></i></button>
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em]">{currentView}</h2>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">National Engineering College</p>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-8">{children}</div>
      </main>
    </div>
  );
};

const SidebarItem = ({ icon, label, active = false, isOpen = true, onClick }: { icon: string; label: string; active?: boolean; isOpen?: boolean; onClick: () => void }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${active ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
    <i className={`fa-solid ${icon} w-6 text-center text-lg`}></i>
    {isOpen && <span className="font-bold text-xs uppercase tracking-wider whitespace-nowrap">{label}</span>}
  </button>
);

export default Layout;
