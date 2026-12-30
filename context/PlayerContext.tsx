
import React, { createContext, useState, useRef, useEffect, useCallback, ReactNode } from 'react';
import { Song, LyricLine, VibeMode, UserPlaylist, MediaType, SavedAlbum, SavedArtist } from '../types';
import { getLibrarySongs } from '../services/youtubeService';
import { getLyrics, generatePlaylist } from '../services/geminiService';
import { inferMediaType } from '../utils/mediaType';

declare global {
  interface Window {
    onYouTubeIframeAPIReady: (payload?: any) => void;
    YT: any;
  }
}

interface PlayerContextType {
  isPlaying: boolean;
  isBuffering: boolean;
  playbackError: string | null;
  currentSong: Song | null;
  currentTime: number;
  duration: number;
  volume: number;
  playlist: Song[];
  playSong: (song: Song, playlist?: Song[]) => void;
  togglePlayPause: () => void;
  playNext: (isManual?: boolean) => void;
  playPrev: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  loadPlaylist: (songs: Song[], autoPlay?: boolean) => void;
  isLibraryLoading: boolean;
  libraryLoadError: string | null;
  isQueueVisible: boolean;
  toggleQueue: () => void;
  removeFromPlaylist: (index: number) => void;
  reorderPlaylist: (sourceIndex: number, destinationIndex: number) => void;
  currentSongIndex: number | null;
  playingPreview: Song | null;
  isPreviewPlaying: boolean;
  playPreview: (song: Song) => void;
  favorites: Song[];
  toggleFavorite: (song: Song) => void;
  recentlyPlayed: Song[];
  clearHistory: (type?: MediaType | 'all') => void;
  userPlaylists: UserPlaylist[];
  createUserPlaylist: (name: string, description?: string, initialSong?: Song) => UserPlaylist;
  toggleSavePlaylist: (playlist: { id: string; name: string; description?: string; author?: string; coverUrl?: string; songs: Song[] }) => void;
  isPlaylistSaved: (playlistId: string) => boolean;
  deleteUserPlaylist: (playlistId: string) => void;
  addSongToUserPlaylist: (playlistId: string, song: Song) => void;
  removeSongFromUserPlaylist: (playlistId: string, songId: string) => void;
  savedAlbums: SavedAlbum[];
  toggleSaveAlbum: (album: Omit<SavedAlbum, 'savedAt'>) => void;
  isAlbumSaved: (albumId: string) => boolean;
  savedArtists: SavedArtist[];
  toggleSaveArtist: (artist: Omit<SavedArtist, 'savedAt'>) => void;
  isArtistSaved: (artistId: string) => boolean;
  playlistModalSong: Song | null;
  openAddToPlaylistModal: (song: Song) => void;
  closeAddToPlaylistModal: () => void;
  isPlayerExpanded: boolean;
  togglePlayerExpansion: () => void;
  currentLyrics: LyricLine[] | null;
  isLyricsLoading: boolean;
  isShuffle: boolean;
  toggleShuffle: () => void;
  repeatMode: 'off' | 'all' | 'one';
  toggleRepeat: () => void;
  currentVibe: VibeMode;
  generateVibeMix: () => void;
}

export const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

interface PlayerProviderProps {
    children: ReactNode;
}

export const PlayerProvider: React.FC<PlayerProviderProps> = ({ children }) => {
  const [playlist, setPlaylist] = useState<Song[]>(() => {
      try {
          return JSON.parse(localStorage.getItem('ruby_playlist') || localStorage.getItem('nabify_playlist') || '[]');
      } catch {
          return [];
      }
  });
  
  const [currentSongIndex, setCurrentSongIndex] = useState<number | null>(null);
  
  const [favorites, setFavorites] = useState<Song[]>(() => {
      try {
          return JSON.parse(localStorage.getItem('ruby_favorites') || localStorage.getItem('nabify_favorites') || '[]');
      } catch {
          return [];
      }
  });

  const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>(() => {
       try {
           return JSON.parse(localStorage.getItem('ruby_history') || localStorage.getItem('nabify_history') || '[]');
       } catch {
           return [];
       }
  });

  const [userPlaylists, setUserPlaylists] = useState<UserPlaylist[]>(() => {
      try {
          const parsed = JSON.parse(localStorage.getItem('ruby_user_playlists') || '[]');
          return Array.isArray(parsed) ? parsed : [];
      } catch {
          return [];
      }
  });

  const [savedAlbums, setSavedAlbums] = useState<SavedAlbum[]>(() => {
      try {
          const parsed = JSON.parse(localStorage.getItem('ruby_saved_albums') || '[]');
          return Array.isArray(parsed) ? parsed : [];
      } catch {
          return [];
      }
  });

  const [savedArtists, setSavedArtists] = useState<SavedArtist[]>(() => {
      try {
          const parsed = JSON.parse(localStorage.getItem('ruby_saved_artists') || '[]');
          return Array.isArray(parsed) ? parsed : [];
      } catch {
          return [];
      }
  });

  const [playlistModalSong, setPlaylistModalSong] = useState<Song | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(100);
  const [isLibraryLoading, setIsLibraryLoading] = useState(false); 
  const [libraryLoadError, setLibraryLoadError] = useState<string | null>(null);
  const [isQueueVisible, setIsQueueVisible] = useState(false);
  const [isPlayerExpanded, setIsPlayerExpanded] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off');

  const [currentLyrics, setCurrentLyrics] = useState<LyricLine[] | null>(null);
  const [isLyricsLoading, setIsLyricsLoading] = useState(false);
  const [currentVibe, setCurrentVibe] = useState<VibeMode>('Chill');

  const [isYTAPIReady, setIsYTAPIReady] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const ytPlayerRef = useRef<any>(null);
  const timePollerRef = useRef<number | undefined>(undefined);

  const [playingPreview, setPlayingPreview] = useState<Song | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  
  const playlistRef = useRef(playlist);
  playlistRef.current = playlist;

  const currentSong = currentSongIndex !== null ? playlist[currentSongIndex] : null;

  useEffect(() => { localStorage.setItem('ruby_favorites', JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem('ruby_history', JSON.stringify(recentlyPlayed)); }, [recentlyPlayed]);
  useEffect(() => { localStorage.setItem('ruby_playlist', JSON.stringify(playlist)); }, [playlist]);
  useEffect(() => { localStorage.setItem('ruby_user_playlists', JSON.stringify(userPlaylists)); }, [userPlaylists]);
  useEffect(() => { localStorage.setItem('ruby_saved_albums', JSON.stringify(savedAlbums)); }, [savedAlbums]);
  useEffect(() => { localStorage.setItem('ruby_saved_artists', JSON.stringify(savedArtists)); }, [savedArtists]);

  const toggleShuffle = () => setIsShuffle(prev => !prev);
  const toggleRepeat = () => {
      setRepeatMode(prev => {
          if (prev === 'off') return 'all';
          if (prev === 'all') return 'one';
          return 'off';
      });
  };

  const generateVibeMix = async () => {
    const vibes: VibeMode[] = ['Chill', 'Energetic', 'Focus', 'Party', 'Melancholy', 'Late Night', 'Sunday Morning'];
    const nextIndex = (vibes.indexOf(currentVibe) + 1) % vibes.length;
    const nextVibe = vibes[nextIndex];
    setCurrentVibe(nextVibe);

    setIsLibraryLoading(true);
    try {
        const library = await getLibrarySongs();
        const songs = await generatePlaylist(`Create a ${nextVibe} playlist`, library);
        loadPlaylist(songs, true);
    } catch (err) {
        console.error("Failed to generate vibe mix:", err);
    } finally {
        setIsLibraryLoading(false);
    }
  };

  useEffect(() => {
      if (currentSong) {
          setCurrentLyrics(null);
          setIsLyricsLoading(true);
          getLyrics(currentSong).then(lyrics => {
              setCurrentLyrics(lyrics);
          }).catch(err => {
              console.error(err);
              setCurrentLyrics([{ time: 0, text: "Lyrics not available" }]);
          }).finally(() => setIsLyricsLoading(false));
      }
  }, [currentSong?.id]);

  useEffect(() => {
    previewAudioRef.current = new Audio();
    previewAudioRef.current.volume = 0.4;
    
    const audio = previewAudioRef.current;
    const onPlay = () => setIsPreviewPlaying(true);
    const onPause = () => setIsPreviewPlaying(false);
    const onEnded = () => {
      setIsPreviewPlaying(false);
      setPlayingPreview(null);
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.pause();
    }
  }, []);

  const togglePlayerExpansion = () => setIsPlayerExpanded(prev => !prev);

  const toggleFavorite = (song: Song) => {
      setFavorites(prev => {
          const exists = prev.find(s => s.id === song.id);
          if (exists) {
              return prev.filter(s => s.id !== song.id);
          }
          return [...prev, song];
      });
  };

  const addToRecentlyPlayed = (song: Song) => {
      const tagged: Song = { ...song, mediaType: inferMediaType(song) };
      setRecentlyPlayed(prev => {
          const filtered = prev.filter(s => s.id !== tagged.id);
          return [tagged, ...filtered].slice(0, 60);
      });
  };

  const clearHistory = (type: MediaType | 'all' = 'all') => {
      if (type === 'all') {
          setRecentlyPlayed([]);
          return;
      }
      setRecentlyPlayed(prev => prev.filter(song => inferMediaType(song) !== type));
  };

  const createUserPlaylist = (name: string, description = '', initialSong?: Song): UserPlaylist => {
      const cleanName = name.trim() || 'My Playlist';
      const newPlaylist: UserPlaylist = {
          id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: cleanName,
          description: description.trim() || undefined,
          songs: initialSong ? [{ ...initialSong, mediaType: inferMediaType(initialSong) }] : [],
          createdAt: new Date().toISOString(),
      };
      setUserPlaylists(prev => [newPlaylist, ...prev]);
      return newPlaylist;
  };

  const deleteUserPlaylist = (playlistId: string) => {
      setUserPlaylists(prev => prev.filter(pl => pl.id !== playlistId));
  };

  const isPlaylistSaved = (playlistId: string) =>
      userPlaylists.some(pl => pl.id === playlistId);

  const toggleSavePlaylist = (incoming: {
      id: string;
      name: string;
      description?: string;
      author?: string;
      coverUrl?: string;
      songs: Song[];
  }) => {
      setUserPlaylists(prev => {
          if (prev.some(pl => pl.id === incoming.id)) {
              return prev.filter(pl => pl.id !== incoming.id);
          }
          const saved: UserPlaylist = {
              id: incoming.id,
              name: incoming.name,
              description: incoming.description,
              author: incoming.author,
              coverUrl: incoming.coverUrl || incoming.songs[0]?.albumArtUrl,
              songs: incoming.songs.map(s => ({ ...s, mediaType: inferMediaType(s) })),
              createdAt: new Date().toISOString(),
          };
          return [saved, ...prev];
      });
  };

  const isAlbumSaved = (albumId: string) =>
      savedAlbums.some(album => album.id === albumId);

  const toggleSaveAlbum = (album: Omit<SavedAlbum, 'savedAt'>) => {
      setSavedAlbums(prev => {
          if (prev.some(item => item.id === album.id)) {
              return prev.filter(item => item.id !== album.id);
          }
          const entry: SavedAlbum = {
              ...album,
              songs: album.songs.map(s => ({ ...s, mediaType: inferMediaType(s) })),
              savedAt: new Date().toISOString(),
          };
          return [entry, ...prev];
      });
  };

  const isArtistSaved = (artistId: string) =>
      savedArtists.some(artist => artist.id === artistId);

  const toggleSaveArtist = (artist: Omit<SavedArtist, 'savedAt'>) => {
      setSavedArtists(prev => {
          if (prev.some(item => item.id === artist.id)) {
              return prev.filter(item => item.id !== artist.id);
          }
          const entry: SavedArtist = {
              ...artist,
              songs: artist.songs.map(s => ({ ...s, mediaType: inferMediaType(s) })),
              savedAt: new Date().toISOString(),
          };
          return [entry, ...prev];
      });
  };

  const addSongToUserPlaylist = (playlistId: string, song: Song) => {
      const tagged: Song = { ...song, mediaType: inferMediaType(song) };
      setUserPlaylists(prev => prev.map(pl => {
          if (pl.id !== playlistId) return pl;
          if (pl.songs.some(s => s.id === tagged.id)) return pl;
          return { ...pl, songs: [...pl.songs, tagged] };
      }));
  };

  const removeSongFromUserPlaylist = (playlistId: string, songId: string) => {
      setUserPlaylists(prev => prev.map(pl => {
          if (pl.id !== playlistId) return pl;
          return { ...pl, songs: pl.songs.filter(s => s.id !== songId) };
      }));
  };

  const openAddToPlaylistModal = (song: Song) => setPlaylistModalSong(song);
  const closeAddToPlaylistModal = () => setPlaylistModalSong(null);

  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = "https://www.youtube.com/iframe_api";
      window.onYouTubeIframeAPIReady = (_payload?: any) => setIsYTAPIReady(true);
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode!.insertBefore(tag, firstScriptTag);
    } else {
      setIsYTAPIReady(true);
    }

    return () => {
      clearInterval(timePollerRef.current);
    }
  }, []);

  const pollTime = useCallback(() => {
    const player = ytPlayerRef.current;
    if (!player || typeof player.getCurrentTime !== 'function') return;
    
    clearInterval(timePollerRef.current);

    timePollerRef.current = window.setInterval(() => {
      if(player && typeof player.getCurrentTime === 'function') {
        const time = player.getCurrentTime();
        if (time !== currentTime) {
            setCurrentTime(time);
        }
        const dur = player.getDuration();
        if (dur !== duration) {
            setDuration(dur);
        }
      }
    }, 500);
  }, [currentTime, duration]);

  const onPlayerReady = useCallback(() => {
    setIsPlayerReady(true);
    if (ytPlayerRef.current) {
        ytPlayerRef.current.setVolume(volume);
    }
  }, [volume]);
  
  const playNext = useCallback((isManual = false) => {
      if (playlistRef.current.length === 0) return;
      
      const currentIndex = currentSongIndex === null ? -1 : currentSongIndex;
      let newIndex: number;

      // Repeat One only applies to automatic transitions
      if (repeatMode === 'one' && !isManual) {
          newIndex = currentIndex;
      } else if (isShuffle) {
          do {
              newIndex = Math.floor(Math.random() * playlistRef.current.length);
          } while (newIndex === currentIndex && playlistRef.current.length > 1);
      } else {
          newIndex = (currentIndex + 1) % playlistRef.current.length;
          // If repeat is off and we reached the end
          if (!isManual && repeatMode === 'off' && newIndex === 0 && currentIndex === playlistRef.current.length - 1) {
              setIsPlaying(false);
              return;
          }
      }
      
      const nextSong = playlistRef.current[newIndex];
      if (nextSong && ytPlayerRef.current && isPlayerReady) {
          ytPlayerRef.current.loadVideoById(nextSong.videoId);
          setCurrentSongIndex(newIndex);
          addToRecentlyPlayed(nextSong);
      }
  }, [currentSongIndex, isPlayerReady, isShuffle, repeatMode]);
  
  const onPlayerStateChange = useCallback((event: any) => {
    const state = event.data;
    if (state === window.YT.PlayerState.PLAYING) {
      setIsPlaying(true);
      setIsBuffering(false);
      setPlaybackError(null);
      pollTime();
    } else if (state === window.YT.PlayerState.BUFFERING) {
      setIsBuffering(true);
      clearInterval(timePollerRef.current);
    } else {
      setIsBuffering(false);
      setIsPlaying(false);
      clearInterval(timePollerRef.current);
    }
    if (state === window.YT.PlayerState.ENDED) {
       playNext(false); // isManual = false for automatic transition
    }
  }, [playNext, pollTime]);

  const onPlayerError = useCallback((event: any) => {
    setIsBuffering(false);
    setIsPlaying(false);
    clearInterval(timePollerRef.current);
    const code = Number(event?.data);
    if (code === 101 || code === 150) {
      setPlaybackError('This track is restricted from embedded playback. Skipping to next track.');
    } else if (code === 100) {
      setPlaybackError('This track was removed or is unavailable.');
    } else {
      setPlaybackError('Playback error occurred. Please try another track.');
    }
  }, []); 

  const onPlayerStateChangeRef = useRef(onPlayerStateChange);
  useEffect(() => {
      onPlayerStateChangeRef.current = onPlayerStateChange;
  }, [onPlayerStateChange]);

  useEffect(() => {
    if (isYTAPIReady && !ytPlayerRef.current) {
      const container = document.getElementById('youtube-player-container');
      if (container) {
          ytPlayerRef.current = new window.YT.Player('youtube-player-container', {
            height: '1', 
            width: '1', 
            playerVars: {
              'playsinline': 1,
              'autoplay': 1,
              'controls': 0,
              'origin': window.location.origin,
              'enablejsapi': 1,
            },
            events: {
              'onReady': onPlayerReady,
              'onStateChange': (e: any) => onPlayerStateChangeRef.current(e),
              'onError': onPlayerError,
            }
          });
      }
    }
  }, [isYTAPIReady, onPlayerReady]); 
  
  useEffect(() => {
    const fetchInitialLibrary = async () => {
        if (playlist.length > 0) {
            if (currentSongIndex === null && playlist[0]) {
                setCurrentSongIndex(0);
            }
            return;
        }
        setIsLibraryLoading(true);
        setLibraryLoadError(null);
        try {
            const initialPlaylist = await getLibrarySongs();
            loadPlaylist(initialPlaylist, true);
        } catch (error: any) {
            console.error(error);
            setPlaylist([]);
            setLibraryLoadError('Failed to load library.');
        } finally {
            setIsLibraryLoading(false);
        }
    };
    fetchInitialLibrary();
  }, []);

  // Autoplay restriction bypass for mobile browsers
  useEffect(() => {
    const handleUserInteraction = () => {
      const player = ytPlayerRef.current;
      if (player && isPlayerReady) {
        if (currentSong && isPlaying) {
          try {
            player.playVideo();
          } catch (e) {
            console.error("Autoplay bypass failed:", e);
          }
        }
        document.removeEventListener('click', handleUserInteraction);
        document.removeEventListener('touchstart', handleUserInteraction);
      }
    };

    document.addEventListener('click', handleUserInteraction);
    document.addEventListener('touchstart', handleUserInteraction);

    return () => {
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('touchstart', handleUserInteraction);
    };
  }, [isPlayerReady, currentSong?.id, isPlaying]);
  
  useEffect(() => {
    const player = ytPlayerRef.current;
    if (player && typeof player.setVolume === 'function') {
      player.setVolume(volume);
    }
  }, [volume]);

  // Background playback & OS/browser lock-screen controls (Media Session API)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    if (!currentSong) {
      ms.metadata = null;
      ms.playbackState = 'none';
      return;
    }

    const artworkUrl = currentSong.albumArtUrl || '/vixo-512.png';
    try {
      ms.metadata = new MediaMetadata({
        title: currentSong.title,
        artist: currentSong.artist,
        album: currentSong.album || 'VIXO',
        artwork: [
          { src: artworkUrl, sizes: '480x360', type: 'image/jpeg' },
          { src: '/vixo-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/vixo-512.png', sizes: '512x512', type: 'image/png' },
        ],
      });
    } catch {
      // Ignore browsers with partial MediaMetadata support
    }
    ms.playbackState = isPlaying ? 'playing' : 'paused';

    const safeSetHandler = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        // Action unsupported in this browser
      }
    };

    safeSetHandler('play', () => {
      const player = ytPlayerRef.current;
      if (player && isPlayerReady) player.playVideo();
    });
    safeSetHandler('pause', () => {
      const player = ytPlayerRef.current;
      if (player && isPlayerReady) player.pauseVideo();
    });
    safeSetHandler('previoustrack', () => playPrev());
    safeSetHandler('nexttrack', () => playNext(true));
    safeSetHandler('seekto', (details) => {
      if (typeof details.seekTime === 'number') seek(details.seekTime);
    });
    safeSetHandler('seekbackward', (details) => {
      const offset = details.seekOffset || 10;
      seek(Math.max(0, currentTime - offset));
    });
    safeSetHandler('seekforward', (details) => {
      const offset = details.seekOffset || 10;
      seek(Math.min(duration || currentTime + offset, currentTime + offset));
    });

    if (typeof ms.setPositionState === 'function' && Number.isFinite(duration) && duration > 0) {
      try {
        ms.setPositionState({
          duration,
          playbackRate: 1,
          position: Math.min(Math.max(currentTime, 0), duration),
        });
      } catch {
        // Position out of range during track transitions
      }
    }
  }, [currentSong?.id, isPlaying, isPlayerReady, duration, currentTime, playNext]);

  const playSong = (song: Song, playlistContext?: Song[]) => {
    const player = ytPlayerRef.current;
    if (!player || !isPlayerReady) return;

    player.loadVideoById(song.videoId);
    setPlaybackError(null);
    setIsBuffering(true);
    setIsPlaying(true); 
    if (window.innerWidth < 768) {
        setIsPlayerExpanded(true);
    }

    const newPlaylist = playlistContext || playlistRef.current;
    const songIndex = newPlaylist.findIndex(s => s.id === song.id);
    
    if (songIndex !== -1) {
      if (playlistContext) {
        setPlaylist(newPlaylist);
      }
      setCurrentSongIndex(songIndex);
      addToRecentlyPlayed(song);
    }
  };

  const togglePlayPause = () => {
    const player = ytPlayerRef.current;
    if (!player || !isPlayerReady) return;
    
    const playerState = player.getPlayerState();
    if (playerState === window.YT.PlayerState.PLAYING) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  };

  const playPrev = () => {
    if (playlistRef.current.length === 0 || !ytPlayerRef.current || !isPlayerReady) return;

    // Get absolute latest time from player for accuracy
    const actualTime = ytPlayerRef.current.getCurrentTime();
    
    // 3-second rule: Skip to beginning if played more than 3 seconds
    if (actualTime > 3) {
        seek(0);
        return;
    }

    const currentIndex = currentSongIndex === null ? 0 : currentSongIndex;
    let newIndex: number;

    if (isShuffle) {
         newIndex = Math.floor(Math.random() * playlistRef.current.length);
    } else {
         newIndex = (currentIndex - 1 + playlistRef.current.length) % playlistRef.current.length;
    }
    
    const prevSong = playlistRef.current[newIndex];
    if (prevSong) {
        ytPlayerRef.current.loadVideoById(prevSong.videoId);
        setCurrentSongIndex(newIndex);
        addToRecentlyPlayed(prevSong);
    }
  };

  const seek = (time: number) => {
    if (ytPlayerRef.current) {
      ytPlayerRef.current.seekTo(time, true);
      setCurrentTime(time);
    }
  };
  
  const loadPlaylist = (songs: Song[], autoPlay = false) => {
    setPlaylist(songs);
    if (songs.length === 0) {
      setCurrentSongIndex(null);
      if (ytPlayerRef.current) ytPlayerRef.current.stopVideo();
      setIsPlaying(false);
      return;
    }

    if (autoPlay && songs[0]) {
      playSong(songs[0], songs);
    } else {
      setCurrentSongIndex(0);
      if (ytPlayerRef.current && isPlayerReady) {
        ytPlayerRef.current.cueVideoById(songs[0].videoId);
      }
      setIsPlaying(false);
    }
  };

  const toggleQueue = () => setIsQueueVisible(prev => !prev);

  const removeFromPlaylist = (indexToRemove: number) => {
    const currentPlaylist = playlistRef.current;
    let newIndex = currentSongIndex;
    
    if (currentSongIndex !== null) {
        if (indexToRemove < currentSongIndex) {
            newIndex = currentSongIndex - 1;
        } 
    }

    const newPlaylist = currentPlaylist.filter((_, index) => index !== indexToRemove);
    setPlaylist(newPlaylist);
    setCurrentSongIndex(newIndex);
  };
  
  const reorderPlaylist = (sourceIndex: number, destinationIndex: number) => {
      const newPlaylist = [...playlist];
      const [removed] = newPlaylist.splice(sourceIndex, 1);
      newPlaylist.splice(destinationIndex, 0, removed);

      if (currentSongIndex !== null) {
          let newIndex = currentSongIndex;
          if (currentSongIndex === sourceIndex) {
              newIndex = destinationIndex;
          } else if (sourceIndex < currentSongIndex && destinationIndex >= currentSongIndex) {
              newIndex--;
          } else if (sourceIndex > currentSongIndex && destinationIndex <= currentSongIndex) {
              newIndex++;
          }
          setCurrentSongIndex(newIndex);
      }
      setPlaylist(newPlaylist);
  };

  const playPreview = (song: Song) => {
    if (!song.previewUrl || !previewAudioRef.current) return;
    
    if (playingPreview?.id === song.id) {
      if (previewAudioRef.current.paused) {
        previewAudioRef.current.play();
      } else {
        previewAudioRef.current.pause();
      }
    } else {
      setPlayingPreview(song);
      previewAudioRef.current.src = song.previewUrl;
      previewAudioRef.current.play();
    }
  };

  const value = {
    isPlaying,
    isBuffering,
    playbackError,
    currentSong,
    currentTime,
    duration,
    volume,
    playlist,
    playSong,
    togglePlayPause,
    playNext: () => playNext(true), // Expose as manual skip
    playPrev,
    seek,
    setVolume,
    loadPlaylist,
    isLibraryLoading,
    libraryLoadError,
    isQueueVisible,
    toggleQueue,
    removeFromPlaylist,
    reorderPlaylist,
    currentSongIndex,
    playingPreview,
    isPreviewPlaying,
    playPreview,
    favorites,
    toggleFavorite,
    recentlyPlayed,
    clearHistory,
    userPlaylists,
    createUserPlaylist,
    toggleSavePlaylist,
    isPlaylistSaved,
    deleteUserPlaylist,
    addSongToUserPlaylist,
    removeSongFromUserPlaylist,
    savedAlbums,
    toggleSaveAlbum,
    isAlbumSaved,
    savedArtists,
    toggleSaveArtist,
    isArtistSaved,
    playlistModalSong,
    openAddToPlaylistModal,
    closeAddToPlaylistModal,
    isPlayerExpanded,
    togglePlayerExpansion,
    currentLyrics,
    isLyricsLoading,
    isShuffle,
    toggleShuffle,
    repeatMode,
    toggleRepeat,
    currentVibe,
    generateVibeMix,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};
