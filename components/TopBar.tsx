import React, { useState, useRef, useEffect } from 'react';
import { ICON_SETTINGS, ICON_BELL, ICON_CLOCK } from '../constants';
import { ViewType } from '../App';
import { useAuth } from '../context/AuthContext';
import { useAppSettings } from '../hooks/useAppSettings';
import { useInstallPrompt } from '../hooks/useInstallPrompt';

interface TopBarProps {
  activeView?: ViewType;
  setActiveView: (view: ViewType) => void;
}

const TopBar: React.FC<TopBarProps> = ({ setActiveView }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const { settings, updateSettings } = useAppSettings();
  const { canNativeInstall, isInstalled, isIOS, promptInstall } = useInstallPrompt();
  const isLight = settings.theme === 'light';

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const notifications = [
    { id: 1, title: 'Welcome to VIXO', time: 'Just now', unread: true },
    { id: 2, title: 'New Music & Podcasts Ready', time: '1 hour ago', unread: true },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;
  const userName = user?.name?.trim() || 'User';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInstallClick = async () => {
    if (canNativeInstall) {
      await promptInstall();
      return;
    }
    setShowInstallHelp(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between gap-2 px-3.5 md:px-6 py-2 bg-[#041a2d]/95 backdrop-blur-xl min-h-[58px] border-b border-[#1a3552]/80">
        <div
          onClick={() => setActiveView('home')}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer"
        >
          <img
            src="/vixo-logo.svg"
            alt="VIXO"
            className="w-7 h-7 md:hidden rounded-lg shrink-0"
          />
          {settings.listeningActivity && (
            <h1 className="text-[17px] sm:text-[19px] md:text-[21px] font-bold text-white tracking-tight truncate">
              {getGreeting()}
            </h1>
          )}
          <p className="hidden lg:block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7e9ab6]">
            {settings.compactMode ? 'Compact layout' : 'Full layout'}
          </p>
        </div>

        <div className="flex items-center gap-1 md:gap-2 shrink-0" ref={notifRef}>
          <button
            onClick={() => updateSettings({ theme: isLight ? 'dark' : 'light' })}
            className="p-2 rounded-full hover:bg-white/10 transition-colors text-[#aac3dc] hover:text-white"
            title={isLight ? 'Switch to Dark mode' : 'Switch to Light mode'}
            aria-label={isLight ? 'Switch to Dark mode' : 'Switch to Light mode'}
          >
            {isLight ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" /><path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" /><path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
              </svg>
            )}
          </button>

          {!isInstalled && (
            <button
              onClick={handleInstallClick}
              className="flex items-center gap-1.5 rounded-full bg-[#28e978]/15 border border-[#28e978]/60 hover:bg-[#28e978] text-[#5dff9f] hover:text-[#032010] text-xs font-semibold px-3 py-1.5 transition-colors whitespace-nowrap"
              title="Install VIXO App"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span className="hidden sm:inline">Install App</span>
              <span className="sm:hidden">App</span>
            </button>
          )}

          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-2 rounded-full hover:bg-white/10 transition-colors relative ${showNotifications ? 'text-white' : 'text-[#aac3dc] hover:text-white'}`}
              aria-label="Notifications"
            >
              {ICON_BELL}
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2.5 w-2 h-2 bg-[#6de4f6] rounded-full border border-[#04203a]"></span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-[#0c2744] border border-[#254666] rounded-xl shadow-2xl overflow-hidden z-50">
                <div className="p-3 border-b border-[#254666] font-bold text-xs uppercase tracking-widest text-[#8ea9c3]">
                  Notifications
                </div>
                <div className="max-h-60 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 hover:bg-white/5 cursor-pointer transition-colors border-b border-[#254666] last:border-0"
                    >
                      <p className="text-sm text-white font-medium">{n.title}</p>
                      <p className="text-[10px] text-[#8ea9c3]">{n.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setActiveView('recent')}
            className="p-2 text-[#aac3dc] hover:text-white hover:bg-white/10 rounded-full transition-colors"
            aria-label="History"
          >
            {ICON_CLOCK}
          </button>

          <button
            onClick={() => setActiveView('settings')}
            className="p-2 text-[#aac3dc] hover:text-white hover:bg-white/10 rounded-full transition-colors"
            aria-label="Settings"
          >
            {ICON_SETTINGS}
          </button>

          <button
            onClick={logout}
            className="hidden md:block ml-1 rounded-full bg-[#133654] text-[#8dc7e7] text-[11px] px-2.5 py-1.5 hover:bg-[#1a4469] transition-colors"
          >
            {userName} | Log out
          </button>
        </div>
      </header>

      {showInstallHelp && (
        <div
          className="fixed inset-0 z-[130] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowInstallHelp(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#0a1b2e] border border-[#244466] p-5 text-white space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <img src="/vixo-192.png" alt="VIXO" className="w-12 h-12 rounded-2xl shrink-0" />
              <div>
                <h3 className="text-lg font-bold">Install VIXO App</h3>
                <p className="text-xs text-[#8ea7c0]">Add VIXO as a full-screen shortcut app</p>
              </div>
            </div>

            {isIOS ? (
              <ol className="text-sm text-[#cfe1f5] space-y-2 list-decimal list-inside">
                <li>Tap the <strong>Share</strong> icon in Safari.</li>
                <li>Select <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> to launch VIXO with its logo!</li>
              </ol>
            ) : (
              <ol className="text-sm text-[#cfe1f5] space-y-2 list-decimal list-inside">
                <li>Open your browser menu (<strong>&vellip;</strong> or install icon in the address bar).</li>
                <li>Choose <strong>Install VIXO</strong> / <strong>Add to Home screen</strong>.</li>
                <li>Launch VIXO like a native app with background media controls.</li>
              </ol>
            )}

            <button
              onClick={() => setShowInstallHelp(false)}
              className="w-full rounded-full bg-[#28e978] text-[#02190c] font-bold py-2.5 text-sm"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default TopBar;
