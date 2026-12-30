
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
  const currentTimeRef = useRef(0);
  const durationRef = useRef(0);
  const shouldKeepPlayingRef = useRef(false);
  const bgResumeAttemptsRef = useRef(0);
  const isPlayerReadyRef = useRef(false);
  isPlayerReadyRef.current = isPlayerReady;

  const [playingPreview, setPlayingPreview] = useState<Song | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeEngineRef = useRef<'youtube' | 'audio'>('youtube');
  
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
      if (!player || typeof player.getCurrentTime !== 'function') return;
      const time = Number(player.getCurrentTime()) || 0;
      const dur = Number(player.getDuration()) || 0;

      if (Math.abs(time - currentTimeRef.current) >= 0.25) {
        currentTimeRef.current = time;
        setCurrentTime(time);
      }
      if (dur > 0 && Math.abs(dur - durationRef.current) >= 0.5) {
        durationRef.current = dur;
        setDuration(dur);
      }

      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator && typeof navigator.mediaSession.setPositionState === 'function' && dur > 0) {
        try {
          navigator.mediaSession.setPositionState({
            duration: dur,
            playbackRate: 1,
            position: Math.min(Math.max(time, 0), dur),
          });
        } catch {
          // Ignore transient out-of-range position during track switch
        }
      }
    }, 500);
  }, []);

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
      if (!nextSong) return;

      shouldKeepPlayingRef.current = true;
      bgResumeAttemptsRef.current = 0;

      if (nextSong.audioUrl && bgAudioRef.current) {
          if (ytPlayerRef.current && typeof ytPlayerRef.current.pauseVideo === 'function') {
              try { ytPlayerRef.current.pauseVideo(); } catch {}
          }
          clearInterval(timePollerRef.current);
          activeEngineRef.current = 'audio';
          bgAudioRef.current.src = nextSong.audioUrl;
          bgAudioRef.current.volume = Math.min(Math.max(volume / 100, 0), 1);
          setCurrentSongIndex(newIndex);
          setPlaybackError(null);
          setIsBuffering(true);
          addToRecentlyPlayed(nextSong);
          bgAudioRef.current.play().catch(() => {
              setIsBuffering(false);
              setIsPlaying(false);
              setPlaybackError('Tap Play to start background audio.');
          });
      } else if (ytPlayerRef.current && isPlayerReady) {
          if (bgAudioRef.current) {
              bgAudioRef.current.pause();
          }
          activeEngineRef.current = 'youtube';
          ytPlayerRef.current.loadVideoById(nextSong.videoId);
          setCurrentSongIndex(newIndex);
          setPlaybackError(null);
          setIsBuffering(true);
          addToRecentlyPlayed(nextSong);
      }
  }, [currentSongIndex, isPlayerReady, isShuffle, repeatMode, volume]);
  
  const onPlayerStateChange = useCallback((event: any) => {
    const state = event.data;
    if (state === window.YT.PlayerState.PLAYING) {
      shouldKeepPlayingRef.current = true;
      bgResumeAttemptsRef.current = 0;
      errorSkipCountRef.current = 0;
      setIsPlaying(true);
      setIsBuffering(false);
      setPlaybackError(null);
      pollTime();
    } else if (state === window.YT.PlayerState.BUFFERING) {
      setIsBuffering(true);
      clearInterval(timePollerRef.current);
    } else if (state === window.YT.PlayerState.PAUSED) {
      setIsBuffering(false);
      // Some browsers emit a pause when minimizing/switching tabs even though user wanted playback
      if (document.hidden && shouldKeepPlayingRef.current && bgResumeAttemptsRef.current < 2) {
        bgResumeAttemptsRef.current += 1;
        window.setTimeout(() => {
          if (shouldKeepPlayingRef.current && ytPlayerRef.current?.playVideo) {
            try {
              ytPlayerRef.current.playVideo();
            } catch {
              // Browser denied background resume
            }
          }
        }, 250);
        return;
      }
      setIsPlaying(false);
      clearInterval(timePollerRef.current);
    } else {
      setIsBuffering(false);
      setIsPlaying(false);
      clearInterval(timePollerRef.current);
    }
    if (state === window.YT.PlayerState.ENDED) {
       bgResumeAttemptsRef.current = 0;
       playNext(false); // isManual = false for automatic transition
    }
  }, [playNext, pollTime]);

  const errorSkipCountRef = useRef(0);

  const onPlayerError = useCallback((event: any) => {
    setIsBuffering(false);
    setIsPlaying(false);
    clearInterval(timePollerRef.current);
    const code = Number(event?.data);
    if (code === 101 || code === 150) {
      setPlaybackError('This track is restricted from embedded playback. Skipping...');
    } else if (code === 100) {
      setPlaybackError('This track is unavailable. Skipping...');
    } else {
      setPlaybackError('Playback error occurred. Skipping...');
    }

    if (playlistRef.current.length > 1 && errorSkipCountRef.current < 3) {
      errorSkipCountRef.current += 1;
      window.setTimeout(() => {
        playNext(false);
      }, 1400);
    }
  }, [playNext]); 

  const onPlayerStateChangeRef = useRef(onPlayerStateChange);
  useEffect(() => {
      onPlayerStateChangeRef.current = onPlayerStateChange;
  }, [onPlayerStateChange]);

  useEffect(() => {
    if (isYTAPIReady && !ytPlayerRef.current) {
      const container = document.getElementById('youtube-player-container');
      if (container) {
          ytPlayerRef.current = new window.YT.Player('youtube-player-container', {
            height: '200', 
            width: '200', 
            playerVars: {
              'playsinline': 1,
              'autoplay': 1,
              'controls': 0,
              'rel': 0,
              'modestbranding': 1,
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
  
  // Persistent HTMLAudioElement for true background playback (Audius MP3 & local device files)
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'auto';
    bgAudioRef.current = audio;

    const onPlay = () => {
      if (activeEngineRef.current !== 'audio') return;
      setIsPlaying(true);
      setIsBuffering(false);
      setPlaybackError(null);
    };
    const onPause = () => {
      if (activeEngineRef.current !== 'audio') return;
      setIsPlaying(false);
    };
    const onWaiting = () => {
      if (activeEngineRef.current !== 'audio') return;
      setIsBuffering(true);
    };
    const onLoadedMetadata = () => {
      if (activeEngineRef.current !== 'audio') return;
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      durationRef.current = dur;
      setDuration(dur);
    };
    const onTimeUpdate = () => {
      if (activeEngineRef.current !== 'audio') return;
      const time = audio.currentTime || 0;
      const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
      currentTimeRef.current = time;
      setCurrentTime(time);
      if (dur > 0 && Math.abs(dur - durationRef.current) >= 0.5) {
        durationRef.current = dur;
        setDuration(dur);
      }
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator && typeof navigator.mediaSession.setPositionState === 'function' && dur > 0) {
        try {
          navigator.mediaSession.setPositionState({
            duration: dur,
            playbackRate: 1,
            position: Math.min(Math.max(time, 0), dur),
          });
        } catch {}
      }
    };
    const onEnded = () => {
      if (activeEngineRef.current !== 'audio') return;
      playNextRef.current(false);
    };
    const onError = () => {
      if (activeEngineRef.current !== 'audio') return;
      setIsBuffering(false);
      setIsPlaying(false);
      setPlaybackError('Audio stream unavailable. Try another track.');
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('playing', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('playing', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.pause();
      bgAudioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const player = ytPlayerRef.current;
    if (player && typeof player.setVolume === 'function') {
      player.setVolume(volume);
    }
    if (bgAudioRef.current) {
      bgAudioRef.current.volume = Math.min(Math.max(volume / 100, 0), 1);
    }
  }, [volume]);

  // Background playback & OS/browser lock-screen controls (Media Session API)
  // Kept split into focused effects so metadata & action handlers are NOT wiped every 500ms.
  const playNextRef = useRef(playNext);
  playNextRef.current = playNext;

  const playPrevRef = useRef<() => void>(() => {});
  const seekRef = useRef<(time: number) => void>(() => {});

  useEffect(() => {
    const onVisibilityChange = () => {
      bgResumeAttemptsRef.current = 0;
      const player = ytPlayerRef.current;
      if (!player || !isPlayerReadyRef.current) return;
      if (!document.hidden && shouldKeepPlayingRef.current) {
        try {
          if (typeof player.getPlayerState === 'function' && player.getPlayerState() !== window.YT?.PlayerState?.PLAYING) {
            player.playVideo();
          }
          pollTime();
        } catch {
          // Ignore resume failure
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [pollTime]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    if (!currentSong) {
      ms.metadata = null;
      return;
    }

    const artworkUrl = currentSong.albumArtUrl || '/vixo-512.png';
    try {
      ms.metadata = new MediaMetadata({
        title: currentSong.title,
        artist: currentSong.artist,
        album: currentSong.album || 'VIXO MUSIC',
        artwork: [
          { src: artworkUrl, sizes: '480x360', type: 'image/jpeg' },
          { src: '/vixo-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/vixo-512.png', sizes: '512x512', type: 'image/png' },
        ],
      });
    } catch {
      // Ignore browsers with partial MediaMetadata support
    }
  }, [currentSong?.id]);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      navigator.mediaSession.playbackState = currentSong ? (isPlaying ? 'playing' : 'paused') : 'none';
    }
    const androidBridge = typeof window !== 'undefined' ? (window as any).VixoAndroid : undefined;
    if (androidBridge && typeof androidBridge.setPlaybackState === 'function') {
      try {
        androidBridge.setPlaybackState(
          Boolean(currentSong && isPlaying),
          currentSong?.title || 'VIXO MUSIC',
          currentSong?.artist || 'Playing in background'
        );
      } catch {
        // Ignore bridge failures
      }
    }
  }, [currentSong?.id, isPlaying]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const safeSetHandler = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        // Action unsupported in this browser
      }
    };

    safeSetHandler('play', () => {
      shouldKeepPlayingRef.current = true;
      bgResumeAttemptsRef.current = 0;
      if (activeEngineRef.current === 'audio' && bgAudioRef.current) {
        bgAudioRef.current.play().catch(() => {});
        return;
      }
      const player = ytPlayerRef.current;
      if (player && isPlayerReadyRef.current) player.playVideo();
    });
    safeSetHandler('pause', () => {
      shouldKeepPlayingRef.current = false;
      if (activeEngineRef.current === 'audio' && bgAudioRef.current) {
        bgAudioRef.current.pause();
        return;
      }
      const player = ytPlayerRef.current;
      if (player && isPlayerReadyRef.current) player.pauseVideo();
    });
    safeSetHandler('previoustrack', () => playPrevRef.current());
    safeSetHandler('nexttrack', () => playNextRef.current(true));
    safeSetHandler('seekto', (details) => {
      if (typeof details.seekTime === 'number') seekRef.current(details.seekTime);
    });
    safeSetHandler('seekbackward', (details) => {
      const offset = details.seekOffset || 10;
      seekRef.current(Math.max(0, currentTimeRef.current - offset));
    });
    safeSetHandler('seekforward', (details) => {
      const offset = details.seekOffset || 10;
      const max = durationRef.current || currentTimeRef.current + offset;
      seekRef.current(Math.min(max, currentTimeRef.current + offset));
    });

    return () => {
      safeSetHandler('play', null);
      safeSetHandler('pause', null);
      safeSetHandler('previoustrack', null);
      safeSetHandler('nexttrack', null);
      safeSetHandler('seekto', null);
      safeSetHandler('seekbackward', null);
      safeSetHandler('seekforward', null);
    };
  }, []);

  const playSong = (song: Song, playlistContext?: Song[]) => {
    shouldKeepPlayingRef.current = true;
    bgResumeAttemptsRef.current = 0;
    setPlaybackError(null);
    setCurrentTime(0);
    currentTimeRef.current = 0;

    if (song.audioUrl && bgAudioRef.current) {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.pauseVideo === 'function') {
        try { ytPlayerRef.current.pauseVideo(); } catch {}
      }
      clearInterval(timePollerRef.current);
      activeEngineRef.current = 'audio';
      bgAudioRef.current.src = song.audioUrl;
      bgAudioRef.current.volume = Math.min(Math.max(volume / 100, 0), 1);
      setIsBuffering(true);
      setIsPlaying(true);
      bgAudioRef.current.play().catch(() => {
        setIsBuffering(false);
        setIsPlaying(false);
        setPlaybackError('Tap Play to start background audio.');
      });
    } else {
      const player = ytPlayerRef.current;
      if (!player || !isPlayerReady) return;
      if (bgAudioRef.current) {
        bgAudioRef.current.pause();
      }
      activeEngineRef.current = 'youtube';
      player.loadVideoById(song.videoId);
      setIsBuffering(true);
      setIsPlaying(true);
    }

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
    if (activeEngineRef.current === 'audio' && bgAudioRef.current) {
      if (bgAudioRef.current.paused) {
        shouldKeepPlayingRef.current = true;
        bgResumeAttemptsRef.current = 0;
        bgAudioRef.current.play().catch(() => {
          setPlaybackError('Tap Play to start audio.');
        });
      } else {
        shouldKeepPlayingRef.current = false;
        bgAudioRef.current.pause();
      }
      return;
    }

    const player = ytPlayerRef.current;
    if (!player || !isPlayerReady) return;

    const playerState = player.getPlayerState();
    if (playerState === window.YT.PlayerState.PLAYING || playerState === window.YT.PlayerState.BUFFERING) {
      shouldKeepPlayingRef.current = false;
      player.pauseVideo();
    } else {
      shouldKeepPlayingRef.current = true;
      bgResumeAttemptsRef.current = 0;
      player.playVideo();
    }
  };

  const playPrev = () => {
    if (playlistRef.current.length === 0) return;

    const actualTime =
      activeEngineRef.current === 'audio' && bgAudioRef.current
        ? bgAudioRef.current.currentTime
        : ytPlayerRef.current?.getCurrentTime?.() || 0;

    if (actualTime > 3) {
      seek(0);
      return;
    }

    const currentIndex = currentSongIndex === null ? 0 : currentSongIndex;
    const newIndex = isShuffle
      ? Math.floor(Math.random() * playlistRef.current.length)
      : (currentIndex - 1 + playlistRef.current.length) % playlistRef.current.length;

    const prevSong = playlistRef.current[newIndex];
    if (prevSong) {
      playSong(prevSong, playlistRef.current);
    }
  };

  const seek = (time: number) => {
    if (activeEngineRef.current === 'audio' && bgAudioRef.current) {
      bgAudioRef.current.currentTime = time;
      currentTimeRef.current = time;
      setCurrentTime(time);
      return;
    }
    if (ytPlayerRef.current) {
      ytPlayerRef.current.seekTo(time, true);
      currentTimeRef.current = time;
      setCurrentTime(time);
    }
  };

  playPrevRef.current = playPrev;
  seekRef.current = seek;
  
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
