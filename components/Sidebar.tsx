import React from 'react';
import { ICON_HOME, ICON_SEARCH, ICON_LIBRARY } from '../constants';
import { ViewType } from '../App';
import { useAuth } from '../context/AuthContext';
import { useInstallPrompt } from '../hooks/useInstallPrompt';

interface SidebarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const { user } = useAuth();
  const { canNativeInstall, isInstalled, promptInstall } = useInstallPrompt();

  return (
    <aside className="w-[236px] h-full bg-[#07101b] flex flex-col p-4 border-r border-[#142337]">
      <style>{`
        @keyframes vixo-glow {
          0%, 100% { filter: drop-shadow(0 0 4px rgba(45, 255, 133, 0.24)); transform: translateY(0); }
          50% { filter: drop-shadow(0 0 18px rgba(45, 255, 133, 0.72)); transform: translateY(-2px); }
        }
        @keyframes vixo-letter {
          0%, 100% { transform: translateY(0) scale(1); color: #ffffff; }
          40% { transform: translateY(-6px) scale(1.08); color: #43ff91; }
        }
        @keyframes vixo-mark-spin {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(180deg) scale(1.08); }
          100% { transform: rotate(360deg) scale(1); }
        }
        .vixo-brand { animation: vixo-glow 2.8s ease-in-out infinite; }
        .vixo-brand-letter { animation: vixo-letter 1.8s ease-in-out infinite; display: inline-block; }
        .vixo-brand-letter:nth-child(2) { animation-delay: 120ms; }
        .vixo-brand-letter:nth-child(3) { animation-delay: 240ms; }
        .vixo-brand-letter:nth-child(4) { animation-delay: 360ms; }
        .vixo-mark { animation: vixo-mark-spin 6s linear infinite; }
      `}</style>
      <div className="flex items-center gap-2.5 mb-7 px-2 pt-1 cursor-pointer" onClick={() => setActiveView('home')}>
        <img
          src="/vixo-logo.svg"
          alt="VIXO logo"
          className="h-9 w-9 rounded-[11px] shadow-[0_0_20px_rgba(50,255,138,0.25)] shrink-0"
        />
        <h1 className="vixo-brand text-[23px]/none font-extrabold tracking-tight">
          <span className="vixo-brand-letter">V</span>
          <span className="vixo-brand-letter">I</span>
          <span className="vixo-brand-letter">X</span>
          <span className="vixo-brand-letter">O</span>
        </h1>
      </div>

      <nav className="space-y-1">
        <NavItem icon={ICON_HOME} label="Home" active={activeView === 'home'} onClick={() => setActiveView('home')} />
        <NavItem icon={ICON_SEARCH} label="Search" active={activeView === 'search'} onClick={() => setActiveView('search')} />
        <NavItem icon={ICON_LIBRARY} label="Library" active={activeView === 'library'} onClick={() => setActiveView('library')} />
      </nav>

      <div className="mt-6 pt-6 border-t border-[#111d2d] space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#8fa9c6] mb-2.5 ml-3">My Collection</p>
        <NavItem
          icon={
            <div className="w-6 h-6 bg-gradient-to-br from-[#1ce08a] to-[#07c871] rounded-lg flex items-center justify-center text-white shadow-lg shadow-[#1ce08a]/20">
              <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5A5.5 5.5 0 0 1 7.5 3c1.74 0 3.41.81 4.5 2.09A6.07 6.07 0 0 1 16.5 3 5.5 5.5 0 0 1 22 8.5c0 3.78-3.4 6.86-8.55 11.5Z" />
              </svg>
            </div>
          }
          label="Liked Songs"
          active={activeView === 'favorites'}
          onClick={() => setActiveView('favorites')}
        />
        <NavItem
          icon={<div className="w-6 h-6 bg-[#1a2433] rounded-lg flex items-center justify-center text-white text-[10px] font-bold">H</div>}
          label="History"
          active={activeView === 'recent'}
          onClick={() => setActiveView('recent')}
        />
      </div>

      <div className="mt-auto pt-6 space-y-3">
        {!isInstalled && canNativeInstall && (
          <button
            onClick={() => promptInstall()}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#28e978]/15 border border-[#28e978]/50 hover:bg-[#28e978] text-[#5dff9f] hover:text-[#02190c] font-bold text-xs py-2.5 px-3 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Install VIXO App
          </button>
        )}
        <div
          onClick={() => setActiveView('profile')}
          className="flex items-center gap-3 p-3 rounded-2xl cursor-pointer border border-[#233042] bg-[#121a26] hover:bg-[#192334] transition-colors group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#242b35] overflow-hidden flex items-center justify-center border border-[#394354] group-hover:border-[#2de48e]/50 transition-colors">
            {user?.avatar ? (
              <img src={user.avatar} className="w-full h-full object-cover" alt="Profile" />
            ) : (
              <span className="text-xs text-[#2de48e] font-black">{user?.name?.charAt(0)}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-white truncate">{user?.name}</p>
            <p className="text-[10px] text-[#879ab3] font-bold uppercase tracking-widest">Premium</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

const NavItem: React.FC<{ icon: React.ReactNode; label: string; active: boolean; onClick: () => void }> = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 w-full text-left font-semibold text-[13.5px] ripple ${
      active ? 'text-white bg-[#152236] shadow-[0_6px_20px_rgba(0,0,0,0.22)] border border-[#2a3b55]' : 'text-[#97a9c1] hover:text-white hover:bg-[#101c2c]'
    }`}
  >
    <span className={`transition-colors duration-200 shrink-0 ${active ? 'text-[#1ce08a]' : ''}`}>
      {React.isValidElement(icon) && (icon.type === 'svg') ? React.cloneElement(icon as React.ReactElement<any>, { width: 20, height: 20 }) : icon}
    </span>
    <span className="tracking-tight truncate">{label}</span>
  </button>
);

export default Sidebar;
