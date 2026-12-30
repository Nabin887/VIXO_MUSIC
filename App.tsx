
import React, { useState } from 'react';
import { PlayerProvider } from './context/PlayerContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import MainContent from './components/MainContent';
import Player from './components/Player';
import Queue from './components/Queue';
import MobileNav from './components/MobileNav';
import AddToPlaylistModal from './components/AddToPlaylistModal';
import { usePlayer } from './hooks/usePlayer';
import { useAppSettings } from './hooks/useAppSettings';
import { AuthPage } from './pages/AuthPages';

export type ViewType = 'home' | 'search' | 'favorites' | 'recent' | 'settings' | 'library' | 'profile';

const MainApp: React.FC = () => {
  const { settings } = useAppSettings();
  const initialView: ViewType = (() => {
    const param = new URLSearchParams(window.location.search).get('view');
    if (param === 'search' || param === 'library' || param === 'favorites' || param === 'recent' || param === 'settings' || param === 'profile' || param === 'home') {
      return param;
    }
    return settings.startPage;
  })();
  const [history, setHistory] = useState<ViewType[]>([initialView]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const activeView = history[historyIndex];

  const { isQueueVisible, isPlayerExpanded } = usePlayer();

  const navigateTo = (view: ViewType) => {
    if (view === activeView) return;
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, view]);
    setHistoryIndex(newHistory.length);
  };

  const goBack = () => { if (historyIndex > 0) setHistoryIndex(historyIndex - 1); };
  const goForward = () => { if (historyIndex < history.length - 1) setHistoryIndex(historyIndex + 1); };

  return (
    <div className="relative h-[100dvh] w-full flex flex-col font-sans bg-[var(--ruby-bg)] text-white overflow-hidden transition-colors duration-300 selection:bg-[var(--ruby-accent)]/30">
      <div id="youtube-player-container" className="fixed bottom-0 right-0 w-[200px] h-[200px] opacity-[0.001] pointer-events-none -z-50" aria-hidden="true"></div>
      
      <div className="flex-1 flex overflow-hidden relative">
        <div className="hidden md:flex h-full border-r border-white/5">
            <Sidebar activeView={activeView} setActiveView={navigateTo} />
        </div>
        
        <div className="flex-1 flex flex-col relative w-full min-w-0">
            <MainContent 
                activeView={activeView} 
                setActiveView={navigateTo}
                onBack={goBack}
                onForward={goForward}
                canGoBack={historyIndex > 0}
                canGoForward={historyIndex < history.length - 1}
            />
             {isQueueVisible && <Queue />}
        </div>
      </div>

      {/* Floating Mini Player on Mobile, Docked on Desktop */}
      <div className={`z-[60] w-full shrink-0 transition-all duration-300 ${isPlayerExpanded ? 'absolute inset-0 h-full' : 'relative h-[70px] md:h-[78px] mb-[64px] md:mb-0'}`}>
          <Player />
      </div>

      <MobileNav activeView={activeView} setActiveView={navigateTo} />
      <AddToPlaylistModal />
    </div>
  );
};

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <PlayerProvider>
      <MainApp />
    </PlayerProvider>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
