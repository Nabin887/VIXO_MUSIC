
import React from 'react';
import { ViewType } from '../App';
import { ICON_HOME, ICON_SEARCH, ICON_LIBRARY } from '../constants';
import { usePlayer } from '../hooks/usePlayer';
import { useAuth } from '../context/AuthContext';

interface MobileNavProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
}

const MobileNav: React.FC<MobileNavProps> = ({ activeView, setActiveView }) => {
  const { user } = useAuth();
  const { isPlayerExpanded } = usePlayer();
  
  const NavItem = ({ view, icon, label, isCustom = false }: { view: ViewType, icon: React.ReactNode, label: string, isCustom?: boolean }) => {
    const isActive = activeView === view;
    return (
      <button 
        onClick={() => setActiveView(view)}
        className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-all duration-300 ${isActive ? 'text-[#31e2a7]' : 'text-[#9aa8b8] hover:text-white'}`}
      >
        <div className={`transition-transform duration-300 ${isActive ? 'scale-110 -translate-y-0.5' : ''}`}>
          {isCustom ? icon : React.cloneElement(icon as React.ReactElement<any>, { 
              width: 21, 
              height: 21,
              strokeWidth: isActive ? 2.4 : 1.9
          })}
        </div>
        <span className={`text-[10px] font-semibold tracking-tight ${isActive ? 'opacity-100' : 'opacity-75'}`}>{label}</span>
      </button>
    );
  };

  // Hide when player is expanded to give more room to controls/lyrics
  if (isPlayerExpanded) return null;

  const profileIcon = user?.avatar ? (
    <div className={`w-6 h-6 rounded-full overflow-hidden border transition-all ${activeView === 'profile' ? 'border-[#31e2a7] scale-110' : 'border-white/20'}`}>
      <img src={user.avatar} className="w-full h-full object-cover" alt="Profile" />
    </div>
  ) : (
    <div className={`w-6 h-6 rounded-full bg-[#122234] flex items-center justify-center border transition-all ${activeView === 'profile' ? 'border-[#31e2a7] scale-110' : 'border-white/20'}`}>
      <span className="text-[10px] font-black text-[#31e2a7]">{user?.name?.charAt(0) || 'U'}</span>
    </div>
  );

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-[64px] bg-[#081019]/98 backdrop-blur-2xl border-t border-[#1c2d42] z-[60] flex items-center justify-around px-2 pb-safe shadow-[0_-8px_32px_rgba(0,0,0,0.45)]">
      <NavItem view="home" icon={ICON_HOME} label="Home" />
      <NavItem view="search" icon={ICON_SEARCH} label="Search" />
      <NavItem view="library" icon={ICON_LIBRARY} label="Library" />
      <NavItem view="profile" icon={profileIcon} label="Profile" isCustom={true} />
    </div>
  );
};

export default MobileNav;
