
import React, { useEffect, useMemo, useState } from 'react';
import SongList from './SongList';
import SearchPage from './SearchPage';
import HomeAllView from './HomeAllView';
import PodcastsView from './PodcastsView';
import AudiobooksView from './AudiobooksView';
import LibraryView from './LibraryView';
import SettingsPage from './SettingsPage';
import ProfilePage from './ProfilePage';
import TopBar from './TopBar';
import { usePlayer } from '../hooks/usePlayer';
import { useAuth } from '../context/AuthContext';
import { useAppSettings } from '../hooks/useAppSettings';
import { ViewType } from '../App';
import { ICON_PLAY } from '../constants';
import { PodcastChannel, Song } from '../types';
import { makeEntityId } from '../utils/mediaType';
import {
  getActivityMix,
  getLatestMusic,
  getPopularAudiobooks,
  getTopPodcasts,
  searchSongs,
} from '../services/youtubeService';
import { getAudiusTrending } from '../services/audiusService';

interface MainContentProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  onBack?: () => void;
  onForward?: () => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
}

const MainContent: React.FC<MainContentProps> = ({ 
  activeView, 
  setActiveView 
}) => {
  const {
    playlist,
    favorites,
    recentlyPlayed,
    playSong,
    loadPlaylist,
    toggleSaveAlbum,
    isAlbumSaved,
    toggleSaveArtist,
    isArtistSaved,
    toggleSavePlaylist,
    isPlaylistSaved,
  } = usePlayer();
  const { user } = useAuth();
  const { settings } = useAppSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [homeTab, setHomeTab] = useState<'all' | 'music' | 'podcasts' | 'audiobooks'>('all');
  const [latestMusic, setLatestMusic] = useState<Song[]>([]);
  const [bgAudioTracks, setBgAudioTracks] = useState<Song[]>([]);
  const [homePodcasts, setHomePodcasts] = useState<Song[]>([]);
  const [homeAudiobooks, setHomeAudiobooks] = useState<Song[]>([]);
  const [isHomeLoading, setIsHomeLoading] = useState(true);
  const [pendingPodcastChannel, setPendingPodcastChannel] = useState<PodcastChannel | null>(null);
  const [activeMix, setActiveMix] = useState('home');
  const [isMixLoading, setIsMixLoading] = useState(false);
  const [collectionQuery, setCollectionQuery] = useState('');
  const [collectionTab, setCollectionTab] = useState<'all' | 'songs' | 'albums' | 'artists'>('all');
  const [selectedAlbum, setSelectedAlbum] = useState<Song | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<string | null>(null);
  const [artistSongs, setArtistSongs] = useState<Song[]>([]);
  const [isArtistLoading, setIsArtistLoading] = useState(false);
  const [collectionSearchResults, setCollectionSearchResults] = useState<Song[] | null>(null);
  const [isCollectionSearching, setIsCollectionSearching] = useState(false);

  useEffect(() => {
    const query = collectionQuery.trim();
    if (!query) {
      setCollectionSearchResults(null);
      setIsCollectionSearching(false);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setIsCollectionSearching(true);
      try {
        const results = await searchSongs(query, 24);
        if (!cancelled) setCollectionSearchResults(results);
      } catch {
        if (!cancelled) setCollectionSearchResults([]);
      } finally {
        if (!cancelled) setIsCollectionSearching(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [collectionQuery]);

  useEffect(() => {
    let cancelled = false;
    setIsHomeLoading(true);
    Promise.all([
      getLatestMusic(16),
      getTopPodcasts('all', 12),
      getPopularAudiobooks('all', 12),
      getAudiusTrending(12),
    ])
      .then(([music, pods, books, bgAudio]) => {
        if (cancelled) return;
        setLatestMusic(music);
        setHomePodcasts(pods);
        setHomeAudiobooks(books);
        setBgAudioTracks(bgAudio);
      })
      .finally(() => {
        if (!cancelled) setIsHomeLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadActivityMix = async (mode: string, autoPlay = false) => {
    setActiveMix(mode);
    setIsMixLoading(true);
    try {
      const songs = await getActivityMix(mode);
      loadPlaylist(songs, autoPlay);
    } finally {
      setIsMixLoading(false);
    }
  };
  
  const musicSourceSongs = latestMusic.length > 0 ? latestMusic : playlist;

  const collectionSongs = useMemo(() => {
    const query = collectionQuery.trim().toLowerCase();
    const sourceSongs = collectionSearchResults ?? musicSourceSongs;
    const matchingSongs = sourceSongs.filter((song) => !query ||
      `${song.title} ${song.artist} ${song.album}`.toLowerCase().includes(query));

    if (collectionTab === 'artists') {
      const artists = new Map<string, Song>();
      matchingSongs.forEach((song) => {
        if (!artists.has(song.artist)) artists.set(song.artist, song);
      });
      return Array.from(artists.values());
    }

    if (collectionTab !== 'albums') return matchingSongs;

    const albums = new Map<string, Song>();
    matchingSongs.forEach((song) => {
      if (!albums.has(song.album)) albums.set(song.album, song);
    });
    return Array.from(albums.values());
  }, [collectionQuery, collectionSearchResults, collectionTab, musicSourceSongs]);

  const libraryPreview = useMemo(() => playlist.slice(0, 7), [playlist]);
  const selectedAlbumSongs = useMemo(
    () => selectedAlbum
      ? (collectionSearchResults ?? musicSourceSongs).filter((song) => song.album === selectedAlbum.album)
      : [],
    [collectionSearchResults, musicSourceSongs, selectedAlbum]
  );

  const openArtist = async (artist: string) => {
    setSelectedArtist(artist);
    setSelectedAlbum(null);
    setIsArtistLoading(true);
    try {
      const results = await searchSongs(`${artist} official songs`, 24);
      setArtistSongs(results.length > 0
        ? results
        : (collectionSearchResults ?? musicSourceSongs).filter((song) => song.artist === artist));
    } finally {
      setIsArtistLoading(false);
    }
  };

  const renderHomeScreen = () => (
    <div className={`p-3.5 md:p-6 pb-36 md:pb-28 ${settings.compactMode ? 'space-y-4' : 'space-y-5'}`}>
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {([
          { id: 'all', label: 'All' },
          { id: 'music', label: 'Music' },
          { id: 'podcasts', label: 'Podcasts & Shows' },
          { id: 'audiobooks', label: 'Audiobooks' },
        ] as const).map((item) => (
          <button
            key={item.id}
            onClick={() => setHomeTab(item.id)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 border text-[13px] font-semibold transition-colors ${
              homeTab === item.id
                ? 'bg-white text-[#071829] border-white'
                : 'bg-[#152232] border-[#26384e] text-[#d8e3f1] hover:border-[#63e1f6]/60'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {homeTab === 'all' ? (
        <HomeAllView
          latestMusic={latestMusic}
          bgAudioTracks={bgAudioTracks}
          podcasts={homePodcasts}
          audiobooks={homeAudiobooks}
          isLoading={isHomeLoading}
          activeMix={activeMix}
          isMixLoading={isMixLoading}
          onSelectMix={loadActivityMix}
          onOpenTab={setHomeTab}
          onOpenPodcastChannel={(channel) => {
            setPendingPodcastChannel(channel);
            setHomeTab('podcasts');
          }}
        />
      ) : homeTab === 'podcasts' ? (
        <PodcastsView
          initialChannel={pendingPodcastChannel}
          onClearInitialChannel={() => setPendingPodcastChannel(null)}
        />
      ) : homeTab === 'audiobooks' ? (
        <AudiobooksView />
      ) : (
      <>

      <div className="rounded-3xl border border-[var(--ruby-border)] bg-[linear-gradient(135deg,#0a1a2f,#0f2942)] p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[#8eb3d2] uppercase tracking-[0.25em] text-[11px] mb-2">Location + Activity Mix</p>
            <p className="text-white text-xl md:text-[28px] font-semibold mb-4">Detected mode: {activeMix}</p>
          </div>
          <button
            onClick={() => loadActivityMix(activeMix, true)}
            disabled={isMixLoading}
            className="rounded-full bg-[#63e1f6] text-[#0a2a44] font-semibold px-6 py-3 shadow-[0_10px_30px_rgba(99,225,246,0.35)]"
          >
            {isMixLoading ? 'Loading...' : 'Play Mix'}
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {['home', 'gym', 'driving', 'traveling'].map((mode) => (
            <button
              key={mode}
              onClick={() => loadActivityMix(mode)}
              disabled={isMixLoading}
              className={`rounded-full px-5 py-2 text-sm capitalize border transition-colors disabled:opacity-60 ${activeMix === mode ? 'bg-[#63e1f6] text-[#07314e] border-[#63e1f6]' : 'bg-[#16314d] text-[#b6cae0] border-[#2d4965]'}`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <section className="rounded-2xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <div>
            <p className="text-[#8eb3d2] uppercase tracking-[0.18em] text-[10px] font-semibold mb-1">Your music</p>
            <h2 className="text-[20px] md:text-[24px] font-bold tracking-tight text-white">Song collection</h2>
          </div>
          <label className="relative w-full md:w-72">
            <span className="sr-only">Search your collection</span>
            <input
              value={collectionQuery}
              onChange={(event) => setCollectionQuery(event.target.value)}
              placeholder="Search songs or albums"
              className="w-full rounded-full bg-[#0b2138] border border-[#294866] px-4 py-2.5 text-sm text-white placeholder-[#7891aa] outline-none focus:border-[#63e1f6]"
            />
          </label>
        </div>

        <div className="flex gap-2 mb-5">
          {(['all', 'songs', 'albums', 'artists'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setCollectionTab(tab);
                setSelectedAlbum(null);
                setSelectedArtist(null);
              }}
              className={`rounded-full px-4 py-2 text-sm capitalize border ${collectionTab === tab ? 'bg-[#63e1f6] text-[#07314e] border-[#63e1f6]' : 'bg-[#16314d] text-[#b6cae0] border-[#2d4965]'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {selectedArtist ? (
          <div>
            <button
              onClick={() => setSelectedArtist(null)}
              className="mb-5 text-sm text-[#8eb3d2] hover:text-white transition-colors"
            >
              ← Back to artists
            </button>
            <div className="flex flex-col md:flex-row gap-5 items-start md:items-end rounded-2xl bg-[#101e31] p-4 mb-5">
              {artistSongs[0] && <img src={artistSongs[0].albumArtUrl} alt={selectedArtist} className="w-36 h-36 rounded-xl object-cover" />}
              <div>
                <p className="text-[#8eb3d2] uppercase tracking-[0.25em] text-[11px] mb-2">Artist / Channel</p>
                <h3 className="text-2xl md:text-3xl font-bold text-white">{selectedArtist}</h3>
                <p className="text-[#8ca6c0] mt-2">{isArtistLoading ? 'Loading songs...' : `${artistSongs.length} songs`}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => artistSongs.length > 0 && loadPlaylist(artistSongs, true)}
                    disabled={artistSongs.length === 0}
                    className="rounded-full bg-[#63e1f6] text-[#07314e] font-semibold px-5 py-2 text-sm disabled:opacity-40"
                  >
                    Play All
                  </button>
                  <button
                    onClick={() =>
                      toggleSaveArtist({
                        id: makeEntityId('artist', selectedArtist),
                        name: selectedArtist,
                        avatarUrl: artistSongs[0]?.channelAvatarUrl || artistSongs[0]?.albumArtUrl,
                        songs: artistSongs,
                      })
                    }
                    className={`rounded-full px-4 py-2 text-sm font-semibold border ${
                      isArtistSaved(makeEntityId('artist', selectedArtist))
                        ? 'bg-[#28e978]/20 border-[#28e978] text-[#7dffb3]'
                        : 'bg-white/5 border-white/25 text-white hover:border-[#28e978]'
                    }`}
                  >
                    {isArtistSaved(makeEntityId('artist', selectedArtist)) ? '♥ Saved Artist' : '♡ Follow Artist'}
                  </button>
                  <button
                    onClick={() =>
                      toggleSavePlaylist({
                        id: makeEntityId('pl-artist', selectedArtist, 'this-is'),
                        name: `This Is ${selectedArtist}`,
                        description: `Artist playlist by ${selectedArtist}`,
                        author: selectedArtist,
                        coverUrl: artistSongs[0]?.albumArtUrl,
                        songs: artistSongs,
                      })
                    }
                    disabled={artistSongs.length === 0}
                    className={`rounded-full px-4 py-2 text-sm font-semibold border disabled:opacity-40 ${
                      isPlaylistSaved(makeEntityId('pl-artist', selectedArtist, 'this-is'))
                        ? 'bg-[#63e1f6]/20 border-[#63e1f6] text-[#9defff]'
                        : 'bg-white/5 border-white/25 text-white hover:border-[#63e1f6]'
                    }`}
                  >
                    {isPlaylistSaved(makeEntityId('pl-artist', selectedArtist, 'this-is')) ? '✓ Playlist Saved' : '+ Save Playlist'}
                  </button>
                </div>
              </div>
            </div>
            {!isArtistLoading && <SongList songs={artistSongs} />}
          </div>
        ) : selectedAlbum ? (
          <div>
            <button
              onClick={() => setSelectedAlbum(null)}
              className="mb-5 text-sm text-[#8eb3d2] hover:text-white transition-colors"
            >
              ← Back to albums
            </button>
            <div className="flex flex-col md:flex-row gap-5 items-start md:items-end rounded-2xl bg-[#101e31] p-4 mb-5">
              <img src={selectedAlbum.albumArtUrl} alt={selectedAlbum.album} className="w-36 h-36 rounded-xl object-cover" />
              <div>
                <p className="text-[#8eb3d2] uppercase tracking-[0.25em] text-[11px] mb-2">Album</p>
                <h3 className="text-2xl md:text-3xl font-bold text-white">{selectedAlbum.album}</h3>
                <p className="text-[#8ca6c0] mt-2">{selectedAlbum.artist} · {selectedAlbumSongs.length} songs</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() => selectedAlbumSongs.length > 0 && loadPlaylist(selectedAlbumSongs, true)}
                    disabled={selectedAlbumSongs.length === 0}
                    className="rounded-full bg-[#63e1f6] text-[#07314e] font-semibold px-5 py-2 text-sm disabled:opacity-40"
                  >
                    Play Album
                  </button>
                  <button
                    onClick={() =>
                      toggleSaveAlbum({
                        id: makeEntityId('album', selectedAlbum.album, selectedAlbum.artist),
                        name: selectedAlbum.album,
                        artist: selectedAlbum.artist,
                        coverUrl: selectedAlbum.albumArtUrl,
                        songs: selectedAlbumSongs,
                      })
                    }
                    className={`rounded-full px-4 py-2 text-sm font-semibold border ${
                      isAlbumSaved(makeEntityId('album', selectedAlbum.album, selectedAlbum.artist))
                        ? 'bg-[#28e978]/20 border-[#28e978] text-[#7dffb3]'
                        : 'bg-white/5 border-white/25 text-white hover:border-[#28e978]'
                    }`}
                  >
                    {isAlbumSaved(makeEntityId('album', selectedAlbum.album, selectedAlbum.artist)) ? '♥ Saved Album' : '♡ Save Album'}
                  </button>
                </div>
              </div>
            </div>
            <SongList songs={selectedAlbumSongs} />
          </div>
        ) : collectionSongs.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {collectionSongs.map((song) => (
              <button
                key={`${collectionTab}-${song.id}`}
                onClick={() => collectionTab === 'albums'
                  ? setSelectedAlbum(song)
                  : collectionTab === 'artists'
                    ? openArtist(song.artist)
                    : playSong(song, collectionSearchResults ?? musicSourceSongs)}
                className="group rounded-2xl bg-[#101e31] border border-white/5 p-3 text-left hover:border-[#63e1f6]/60 transition-colors"
              >
                <div className="relative mb-3">
                  <img src={song.albumArtUrl} alt={song.album} className="w-full aspect-video rounded-xl object-cover" />
                  {(collectionTab === 'songs' || collectionTab === 'all') && (
                    <span className="absolute right-2 bottom-2 w-9 h-9 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      {ICON_PLAY}
                    </span>
                  )}
                </div>
                <p className="text-white font-semibold truncate">
                  {collectionTab === 'albums' ? song.album : collectionTab === 'artists' ? song.artist : song.title}
                </p>
                <p className="text-[#8ca6c0] text-sm truncate mt-1">
                  {collectionTab === 'albums' ? `${song.artist} · Open album` : collectionTab === 'artists' ? 'Open artist channel' : song.album}
                </p>
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-[#101e31] p-8 text-center text-[#8ca6c0]">
            {isCollectionSearching ? 'Searching songs and albums...' : 'No songs or albums found.'}
          </p>
        )}
      </section>
      </>
      )}
    </div>
  );

  const renderLibraryScreen = () => {
    const artist = libraryPreview[0]?.artist || 'Unknown Artist';
    const artistSongs = libraryPreview.filter((song) => song.artist === artist);

    return (
      <div className="p-4 md:p-8 pb-40 md:pb-36 space-y-6">
        <div className="rounded-3xl border border-[#46d9f2] bg-[rgba(70,217,242,0.08)] p-5">
          <p className="text-white text-2xl md:text-[32px] font-semibold">{artist}</p>
          <p className="text-[#8da5be] text-lg sm:text-sm mt-1">{artistSongs.length || 1} songs</p>
        </div>

        <div>
          <h2 className="text-2xl md:text-3xl font-semibold mb-4">{artist} - Songs You Played</h2>
          <div className="rounded-3xl overflow-hidden p-3 bg-[var(--ruby-panel)] border border-[var(--ruby-border)]">
            <SongList songs={libraryPreview} />
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4">
          <h3 className="text-lg font-semibold mb-2">Artist Play History</h3>
          <div className="space-y-2 text-sm text-[#90a8c2]">
            {recentlyPlayed.slice(0, 3).map((song, idx) => (
              <div key={`${song.id}-${idx}`} className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0 last:pb-0">
                <p className="truncate max-w-[62%]">{song.title}</p>
                <p className="text-[#738aa4]">{new Date().toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <main className="flex-grow overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(17,39,63,0.55),transparent_28%),var(--ruby-bg)] relative flex flex-col h-full">
      <TopBar activeView={activeView} setActiveView={setActiveView} />

      <div className="flex-1 overflow-y-auto no-scrollbar" style={{ WebkitOverflowScrolling: 'touch' }}>
        {activeView === 'home' && renderHomeScreen()}
        
        {activeView === 'search' && (
            <div className="h-full px-0 py-0">
               <SearchPage query={searchQuery} setQuery={setSearchQuery} />
            </div>
        )}

        {activeView === 'settings' && <SettingsPage />}
        {activeView === 'profile' && <ProfilePage />}
        {activeView === 'library' && <LibraryView />}

        {(activeView === 'favorites' || activeView === 'recent') && (
            <div className="p-6 md:p-8 animate-in slide-in-from-bottom-4 duration-500">
                <header className="mb-8">
                    <h1 className="text-4xl font-black mb-2 capitalize tracking-tighter">
                        {activeView === 'recent' ? 'Recently Played' : activeView}
                    </h1>
                    <p className="text-[#9ab2ca] font-medium">
                      {activeView === 'favorites'
                        ? `Saved songs by ${user?.name || 'you'} (${favorites.length})`
                        : `Curated picks for ${user?.name || 'you'}.`}
                    </p>
                </header>
                <div className="rounded-[32px] overflow-hidden p-4 bg-[var(--ruby-panel)] border border-[var(--ruby-border)]">
                    <SongList songs={activeView === 'favorites' ? favorites : activeView === 'recent' ? recentlyPlayed : playlist} />
                </div>
            </div>
        )}
      </div>
    </main>
  );
};

export default MainContent;
