
import React from 'react';
import { UserRole } from '../types';
import { BRAND_LOGO_URL } from '../constants';

interface SidebarProps {
  role: UserRole;
  setRole: (role: UserRole) => void;
  activeView: string;
  setActiveView: (view: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  user: { name: string; email: string };
}

const Sidebar: React.FC<SidebarProps> = ({ role, setRole, activeView, setActiveView, isOpen, setIsOpen, user }) => {
  const isAdmin = role === 'ADMIN';

  const navItems = [
    { id: 'planner', label: 'Pipeline', icon: 'fa-calendar-days' },
    { id: 'dashboard', label: 'Analytics', icon: 'fa-chart-pie' },
    { id: 'brainstorm', label: 'Brainstorm', icon: '⚡️', isEmoji: true },
  ];

  if (isAdmin) {
    navItems.push(
      { id: 'data', label: 'Import Hub', icon: 'fa-database' },
      { id: 'clients', label: 'Partners', icon: 'fa-user-group' }
    );
  }

  const handleNavClick = (view: string) => {
    setActiveView(view);
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`
        w-72 bg-white h-screen fixed left-0 top-0 flex flex-col text-slate-900 border-r border-slate-200 z-50 transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-8 flex flex-col items-center">
          <div className="w-full px-4 mb-4 flex flex-col items-center">
             <img 
               src={BRAND_LOGO_URL} 
               alt="Bruebird Logo" 
               className="max-h-12 w-auto object-contain mb-4"
             />
             <span className="text-[10px] font-black tracking-[0.4em] text-sky-500 uppercase text-center w-full">Content Studio</span>
          </div>
        </div>

        <nav className="flex-1 p-8 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => (
            <button 
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 ${
                activeView === item.id 
                  ? 'bg-sky-50 text-[#04345c] font-black' 
                  : 'text-slate-400 hover:bg-slate-50 font-bold'
              }`}
            >
              {item.isEmoji ? (
                <span className="w-6 text-xl">{item.icon}</span>
              ) : (
                <i className={`fa-solid ${item.icon} w-6 text-lg`}></i>
              )}
              <span className="text-sm tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-8 border-t border-slate-100 bg-slate-50/50 space-y-6">
          <div className="flex flex-col gap-3">
             <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest px-2">Access Role</p>
             <div className="grid grid-cols-2 bg-white rounded-2xl p-1.5 border border-slate-200">
                <button 
                  onClick={() => setRole('ADMIN')} 
                  className={`text-[10px] font-black py-2.5 rounded-xl transition-all ${role === 'ADMIN' ? 'bg-[#04345c] text-white shadow-md' : 'text-slate-400'}`}
                >
                  AGENCY
                </button>
                <button 
                  onClick={() => setRole('CLIENT')} 
                  className={`text-[10px] font-black py-2.5 rounded-xl transition-all ${role === 'CLIENT' ? 'bg-[#04345c] text-white shadow-md' : 'text-slate-400'}`}
                >
                  CLIENT
                </button>
             </div>
          </div>
          
          <div className="mt-4 flex items-center gap-4 px-2">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-[#04345c] flex items-center justify-center font-black border border-sky-200 shadow-sm">
               {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-black text-[#04345c] truncate">{user.name}</p>
              <p className="text-[9px] text-slate-400 truncate mt-0.5">{user.email}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
