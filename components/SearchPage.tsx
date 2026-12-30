import React, { useEffect, useMemo, useState } from 'react';
import SongList from './SongList';
import { Song } from '../types';
import { searchSongs } from '../services/youtubeService';
import { searchAudiusTracks } from '../services/audiusService';
import { usePlayer } from '../hooks/usePlayer';
import { ICON_ARROW_LEFT, ICON_PLAY, ICON_SEARCH } from '../constants';
import { makeEntityId } from '../utils/mediaType';

const RECENT_SEARCHES_KEY = 'ruby_recent_searches';

const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

type FilterTab = 'all' | 'songs' | 'bgaudio' | 'artists' | 'albums';

interface SearchPageProps {
  query?: string;
  setQuery?: (query: string) => void;
}

interface ArtistGroup {
  name: string;
  imageUrl: string;
  avatarUrl?: string;
  songs: Song[];
}

interface AlbumGroup {
  name: string;
  artist: string;
  coverUrl: string;
  songs: Song[];
}

const AVATAR_GRADIENTS = [
  'from-cyan-500 to-blue-700',
  'from-emerald-500 to-teal-700',
  'from-purple-500 to-indigo-700',
  'from-amber-500 to-orange-700',
  'from-rose-500 to-pink-700',
];

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'A';

const ArtistAvatar: React.FC<{
  name: string;
  src?: string;
  sizeClass: string;
  index?: number;
}> = ({ name, src, sizeClass, index = 0 }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setFailed(true)}
        className={`${sizeClass} rounded-full object-cover bg-[#101e31]`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br ${AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length]} flex items-center justify-center text-white font-bold text-2xl select-none`}
    >
      {getInitials(name)}
    </div>
  );
};

const mergeUniqueSongs = (primary: Song[], extra: Song[]): Song[] => {
  const seen = new Set<string>();
  const merged: Song[] = [];
  for (const song of [...primary, ...extra]) {
    if (!song?.id || seen.has(song.id)) continue;
    seen.add(song.id);
    merged.push(song);
  }
  return merged;
};

const SearchPage: React.FC<SearchPageProps> = ({ query = '', setQuery }) => {
  const {
    loadPlaylist,
    toggleSaveAlbum,
    isAlbumSaved,
    toggleSaveArtist,
    isArtistSaved,
    toggleSavePlaylist,
    isPlaylistSaved,
  } = usePlayer();
  const [results, setResults] = useState<Song[]>([]);
  const [bgAudioResults, setBgAudioResults] = useState<Song[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedArtist, setSelectedArtist] = useState<ArtistGroup | null>(null);
  const [artistSongs, setArtistSongs] = useState<Song[]>([]);
  const [isArtistLoading, setIsArtistLoading] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState<AlbumGroup | null>(null);
  const [albumSongs, setAlbumSongs] = useState<Song[]>([]);
  const [isAlbumLoading, setIsAlbumLoading] = useState(false);

  const debouncedQuery = useDebounce(query, 450);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
      if (Array.isArray(saved)) {
        setRecentSearches(saved.filter((item): item is string => typeof item === 'string').slice(0, 6));
      }
    } catch {
      setRecentSearches([]);
    }
  }, []);

  useEffect(() => {
    setSelectedArtist(null);
    setSelectedAlbum(null);
    setArtistSongs([]);
    setAlbumSongs([]);

    if (!debouncedQuery.trim()) {
      setResults([]);
      setBgAudioResults([]);
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);
    Promise.all([
      searchSongs(debouncedQuery),
      searchAudiusTracks(debouncedQuery, 12),
    ])
      .then(([songs, audiusSongs]) => {
        if (cancelled) return;
        setResults(songs);
        setBgAudioResults(audiusSongs);
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setIsSearching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  useEffect(() => {
    if (!debouncedQuery.trim()) return;
    const value = debouncedQuery.trim();
    setRecentSearches((prev) => {
      const next = [value, ...prev.filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(0, 6);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      return next;
    });
  }, [debouncedQuery]);

  const artistGroups = useMemo<ArtistGroup[]>(() => {
    const map = new Map<string, ArtistGroup>();
    for (const song of results) {
      const key = song.artist.trim().toLowerCase();
      if (!key) continue;
      const existing = map.get(key);
      if (existing) {
        existing.songs.push(song);
        if (!existing.avatarUrl && song.channelAvatarUrl) {
          existing.avatarUrl = song.channelAvatarUrl;
        }
      } else {
        map.set(key, {
          name: song.artist,
          imageUrl: song.albumArtUrl,
          avatarUrl: song.channelAvatarUrl,
          songs: [song],
        });
      }
    }
    return Array.from(map.values());
  }, [results]);

  const albumGroups = useMemo<AlbumGroup[]>(() => {
    const map = new Map<string, AlbumGroup>();
    for (const song of results) {
      const albumName = (song.album || song.artist).trim();
      const key = albumName.toLowerCase();
      if (!key) continue;
      const existing = map.get(key);
      if (existing) {
        existing.songs.push(song);
      } else {
        map.set(key, {
          name: albumName,
          artist: song.artist,
          coverUrl: song.albumArtUrl,
          songs: [song],
        });
      }
    }
    return Array.from(map.values());
  }, [results]);

  const openArtist = async (artist: ArtistGroup) => {
    setSelectedArtist(artist);
    setSelectedAlbum(null);
    setArtistSongs(artist.songs);
    setIsArtistLoading(true);
    try {
      const fetched = await searchSongs(`${artist.name} official songs`, 24);
      setArtistSongs(mergeUniqueSongs(artist.songs, fetched));
    } catch {
      setArtistSongs(artist.songs);
    } finally {
      setIsArtistLoading(false);
    }
  };

  const openAlbum = async (album: AlbumGroup) => {
    setSelectedAlbum(album);
    setSelectedArtist(null);
    setAlbumSongs(album.songs);
    setIsAlbumLoading(true);
    try {
      const searchTerm =
        album.name.toLowerCase() === album.artist.toLowerCase()
          ? `${album.artist} full album songs`
          : `${album.name} ${album.artist} album songs`;
      const fetched = await searchSongs(searchTerm, 20);
      setAlbumSongs(mergeUniqueSongs(album.songs, fetched));
    } catch {
      setAlbumSongs(album.songs);
    } finally {
      setIsAlbumLoading(false);
    }
  };

  const handleTabChange = (tab: FilterTab) => {
    setActiveTab(tab);
    setSelectedArtist(null);
    setSelectedAlbum(null);
  };

  const pill = (tab: FilterTab, label: string) => (
    <button
      key={tab}
      onClick={() => handleTabChange(tab)}
      className={`whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] font-semibold border transition-colors ${
        activeTab === tab
          ? 'bg-white text-[#121212] border-white'
          : 'bg-[#172435] text-[#d6dfec] border-[#2a3c54] hover:border-[#63e1f6]/60'
      }`}
    >
      {label}
    </button>
  );

  const renderSearchBody = () => {
    if (isSearching) {
      return (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-[#63e1f6] border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-sm text-[#8ea7c0]">Searching...</p>
        </div>
      );
    }

    // Artist Channel Detail View
    if (activeTab === 'artists' && selectedArtist) {
      const heroImage = selectedArtist.avatarUrl || selectedArtist.imageUrl || artistSongs[0]?.albumArtUrl;
      const artistId = makeEntityId('artist', selectedArtist.name);
      const artistSaved = isArtistSaved(artistId);
      const artistPlaylistId = makeEntityId('pl-artist', selectedArtist.name, 'this-is');
      const artistPlaylistSaved = isPlaylistSaved(artistPlaylistId);

      // Spotify-style Artist Playlists generated from the artist's fetched collection
      const artistPlaylists = [
        {
          id: artistPlaylistId,
          name: `This Is ${selectedArtist.name}`,
          description: `All top tracks and collection by ${selectedArtist.name}`,
          author: selectedArtist.name,
          coverUrl: heroImage,
          songs: artistSongs,
        },
        ...(artistSongs.length >= 4
          ? [
              {
                id: makeEntityId('pl-artist', selectedArtist.name, 'top-hits'),
                name: `${selectedArtist.name} Top Hits`,
                description: `Most popular hits from ${selectedArtist.name}`,
                author: selectedArtist.name,
                coverUrl: artistSongs[1]?.albumArtUrl || heroImage,
                songs: artistSongs.slice(0, Math.min(10, artistSongs.length)),
              },
            ]
          : []),
      ];

      return (
        <div className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6 space-y-6">
          <button
            onClick={() => setSelectedArtist(null)}
            className="text-sm text-[#8eb3d2] hover:text-white transition-colors"
          >
            &larr; Back to Artists
          </button>

          <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-end rounded-2xl bg-[linear-gradient(135deg,#0c2238,#13324a)] p-5 border border-white/5">
            <ArtistAvatar
              name={selectedArtist.name}
              src={heroImage}
              sizeClass="w-28 h-28 sm:w-36 sm:h-36 shrink-0 shadow-2xl border-2 border-[#63e1f6]/40"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[#63e1f6] uppercase tracking-[0.22em] text-[11px] font-semibold mb-1">
                Artist / Channel
              </p>
              <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight truncate">
                {selectedArtist.name}
              </h2>
              <p className="text-[#9bb4cc] text-sm mt-1">
                {isArtistLoading
                  ? `Loading all songs from ${selectedArtist.name}...`
                  : `${artistSongs.length} songs in collection`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  onClick={() => artistSongs.length > 0 && loadPlaylist(artistSongs, true)}
                  disabled={artistSongs.length === 0}
                  className="rounded-full bg-[#63e1f6] text-[#07314e] font-semibold px-6 py-2.5 text-sm shadow-[0_8px_24px_rgba(99,225,246,0.3)] hover:brightness-110 disabled:opacity-40"
                >
                  Play All
                </button>
                <button
                  onClick={() =>
                    toggleSaveArtist({
                      id: artistId,
                      name: selectedArtist.name,
                      avatarUrl: heroImage,
                      songs: artistSongs,
                    })
                  }
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold border transition-colors ${
                    artistSaved
                      ? 'bg-[#28e978]/20 border-[#28e978] text-[#7dffb3]'
                      : 'bg-white/5 border-white/25 text-white hover:border-[#28e978]'
                  }`}
                >
                  {artistSaved ? '♥ Saved Artist' : '♡ Follow Artist'}
                </button>
                <button
                  onClick={() =>
                    toggleSavePlaylist({
                      id: artistPlaylistId,
                      name: `This Is ${selectedArtist.name}`,
                      description: `Artist playlist by ${selectedArtist.name}`,
                      author: selectedArtist.name,
                      coverUrl: heroImage,
                      songs: artistSongs,
                    })
                  }
                  disabled={artistSongs.length === 0}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold border transition-colors disabled:opacity-40 ${
                    artistPlaylistSaved
                      ? 'bg-[#63e1f6]/20 border-[#63e1f6] text-[#9defff]'
                      : 'bg-white/5 border-white/25 text-white hover:border-[#63e1f6]'
                  }`}
                >
                  {artistPlaylistSaved ? '✓ Playlist Saved' : '+ Save Playlist'}
                </button>
              </div>
            </div>
          </div>

          {/* Spotify-style Artist Playlists */}
          {artistSongs.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-white mb-3 px-1">
                Artist Playlists
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {artistPlaylists.map((pl) => {
                  const plSaved = isPlaylistSaved(pl.id);
                  return (
                    <div
                      key={pl.id}
                      onClick={() => loadPlaylist(pl.songs, true)}
                      className="cursor-pointer group flex items-center gap-3.5 rounded-2xl bg-[#101e31] border border-white/5 hover:border-[#63e1f6]/60 p-3 transition-all"
                    >
                      <img
                        src={pl.coverUrl || heroImage}
                        alt={pl.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#0b1929]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] uppercase tracking-wider text-[#63e1f6] font-semibold">
                          Playlist
                        </p>
                        <p className="text-white font-semibold text-sm truncate">{pl.name}</p>
                        <p className="text-[#8ca6c0] text-xs truncate">
                          {pl.songs.length} songs &middot; {pl.author}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSavePlaylist(pl);
                        }}
                        className={`rounded-full w-9 h-9 flex items-center justify-center border shrink-0 transition-colors ${
                          plSaved
                            ? 'bg-[#28e978]/20 border-[#28e978] text-[#7dffb3]'
                            : 'border-white/20 text-[#9db4cc] hover:text-white hover:border-[#28e978]'
                        }`}
                        title={plSaved ? 'Remove playlist from Library' : 'Like & save playlist to Library'}
                      >
                        {plSaved ? '♥' : '♡'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-lg font-semibold text-white">
                {selectedArtist.name} &mdash; All Songs
              </h3>
              {isArtistLoading && (
                <span className="text-xs text-[#63e1f6] animate-pulse">Loading more...</span>
              )}
            </div>
            <SongList songs={artistSongs} />
          </div>
        </div>
      );
    }

    // Album Detail View
    if (activeTab === 'albums' && selectedAlbum) {
      const albumId = makeEntityId('album', selectedAlbum.name, selectedAlbum.artist);
      const albumSaved = isAlbumSaved(albumId);
      const albumPlaylistId = makeEntityId('pl-album', selectedAlbum.name, selectedAlbum.artist);
      const albumPlaylistSaved = isPlaylistSaved(albumPlaylistId);

      return (
        <div className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6 space-y-5">
          <button
            onClick={() => setSelectedAlbum(null)}
            className="text-sm text-[#8eb3d2] hover:text-white transition-colors"
          >
            &larr; Back to Albums
          </button>

          <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-end rounded-2xl bg-[linear-gradient(135deg,#0c2238,#1b2c4e)] p-5 border border-white/5">
            <img
              src={selectedAlbum.coverUrl}
              alt={selectedAlbum.name}
              className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover shrink-0 shadow-2xl bg-[#0b1929]"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[#63e1f6] uppercase tracking-[0.22em] text-[11px] font-semibold mb-1">
                Album / Collection
              </p>
              <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight truncate">
                {selectedAlbum.name}
              </h2>
              <p className="text-[#9bb4cc] text-sm mt-1 truncate">
                {selectedAlbum.artist} &middot;{' '}
                {isAlbumLoading ? 'Loading album tracks...' : `${albumSongs.length} songs`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  onClick={() => albumSongs.length > 0 && loadPlaylist(albumSongs, true)}
                  disabled={albumSongs.length === 0}
                  className="rounded-full bg-[#63e1f6] text-[#07314e] font-semibold px-6 py-2.5 text-sm shadow-[0_8px_24px_rgba(99,225,246,0.3)] hover:brightness-110 disabled:opacity-40"
                >
                  Play Album
                </button>
                <button
                  onClick={() =>
                    toggleSaveAlbum({
                      id: albumId,
                      name: selectedAlbum.name,
                      artist: selectedAlbum.artist,
                      coverUrl: selectedAlbum.coverUrl,
                      songs: albumSongs,
                    })
                  }
                  disabled={albumSongs.length === 0}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold border transition-colors disabled:opacity-40 ${
                    albumSaved
                      ? 'bg-[#28e978]/20 border-[#28e978] text-[#7dffb3]'
                      : 'bg-white/5 border-white/25 text-white hover:border-[#28e978]'
                  }`}
                >
                  {albumSaved ? '♥ Saved Album' : '♡ Save Album'}
                </button>
                <button
                  onClick={() =>
                    toggleSavePlaylist({
                      id: albumPlaylistId,
                      name: selectedAlbum.name,
                      description: `Album by ${selectedAlbum.artist}`,
                      author: selectedAlbum.artist,
                      coverUrl: selectedAlbum.coverUrl,
                      songs: albumSongs,
                    })
                  }
                  disabled={albumSongs.length === 0}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold border transition-colors disabled:opacity-40 ${
                    albumPlaylistSaved
                      ? 'bg-[#63e1f6]/20 border-[#63e1f6] text-[#9defff]'
                      : 'bg-white/5 border-white/25 text-white hover:border-[#63e1f6]'
                  }`}
                >
                  {albumPlaylistSaved ? '✓ In Playlists' : '+ Save as Playlist'}
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-lg font-semibold text-white">
                Album Songs
              </h3>
              {isAlbumLoading && (
                <span className="text-xs text-[#63e1f6] animate-pulse">Loading more...</span>
              )}
            </div>
            <SongList songs={albumSongs} />
          </div>
        </div>
      );
    }

    // Artists Grid
    if (activeTab === 'artists') {
      if (artistGroups.length === 0) {
        return (
          <p className="rounded-3xl bg-[var(--ruby-panel)] border border-[var(--ruby-border)] p-8 text-center text-[#8ca6c0]">
            No artists found.
          </p>
        );
      }

      return (
        <div className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6">
          <p className="text-[#8eb3d2] uppercase tracking-[0.22em] text-[11px] mb-1">
            Channels &amp; Artists
          </p>
          <h2 className="text-xl md:text-2xl font-bold text-white mb-5">
            Artists ({artistGroups.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {artistGroups.map((artist, index) => (
              <button
                key={artist.name}
                onClick={() => openArtist(artist)}
                className="group rounded-2xl bg-[#101e31] border border-white/5 hover:border-[#63e1f6]/60 hover:bg-[#142740] p-4 text-center transition-all flex flex-col items-center"
              >
                <div className="relative mb-3 w-full max-w-[140px]">
                  <ArtistAvatar
                    name={artist.name}
                    src={artist.avatarUrl || artist.imageUrl}
                    sizeClass="w-full aspect-square shadow-xl"
                    index={index}
                  />
                  <span className="absolute right-1 bottom-1 w-9 h-9 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all shadow-lg">
                    {ICON_PLAY}
                  </span>
                </div>
                <p className="text-white font-semibold text-sm truncate w-full">{artist.name}</p>
                <p className="text-[#8ca6c0] text-xs mt-1 truncate w-full">
                  Artist &middot; {artist.songs.length} {artist.songs.length === 1 ? 'song' : 'songs'}
                </p>
              </button>
            ))}
          </div>
        </div>
      );
    }

    // Albums Grid
    if (activeTab === 'albums') {
      if (albumGroups.length === 0) {
        return (
          <p className="rounded-3xl bg-[var(--ruby-panel)] border border-[var(--ruby-border)] p-8 text-center text-[#8ca6c0]">
            No albums found.
          </p>
        );
      }

      return (
        <div className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6">
          <p className="text-[#8eb3d2] uppercase tracking-[0.22em] text-[11px] mb-1">
            Collections
          </p>
          <h2 className="text-xl md:text-2xl font-bold text-white mb-5">
            Albums ({albumGroups.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {albumGroups.map((album) => (
              <button
                key={`${album.name}-${album.artist}`}
                onClick={() => openAlbum(album)}
                className="group rounded-2xl bg-[#101e31] border border-white/5 hover:border-[#63e1f6]/60 hover:bg-[#142740] p-3 text-left transition-all flex flex-col"
              >
                <div className="relative mb-3 overflow-hidden rounded-xl w-full">
                  <img
                    src={album.coverUrl}
                    alt={album.name}
                    className="w-full aspect-square object-cover group-hover:scale-[1.03] transition-transform duration-300 bg-[#0b1929]"
                  />
                  <span className="absolute right-2 bottom-2 w-9 h-9 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all shadow-lg">
                    {ICON_PLAY}
                  </span>
                </div>
                <p className="text-white font-semibold text-sm truncate w-full">{album.name}</p>
                <p className="text-[#8ca6c0] text-xs mt-1 truncate w-full">
                  {album.artist} &middot; {album.songs.length} {album.songs.length === 1 ? 'song' : 'songs'}
                </p>
              </button>
            ))}
          </div>
        </div>
      );
    }

    // Background Audio (MP3) tab
    if (activeTab === 'bgaudio') {
      return (
        <div className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-3 md:p-5 space-y-3">
          <div className="px-1">
            <p className="text-[#28e978] uppercase tracking-[0.2em] text-[10px] font-semibold">
              Screen-Off &amp; Minimized Ready
            </p>
            <h2 className="text-lg font-bold text-white">
              Background Audio ({bgAudioResults.length})
            </h2>
          </div>
          {bgAudioResults.length === 0 ? (
            <p className="text-center text-[#8ca6c0] text-sm py-8">
              No background MP3 tracks found for &ldquo;{debouncedQuery}&rdquo;.
            </p>
          ) : (
            <SongList songs={bgAudioResults} />
          )}
        </div>
      );
    }

    // Songs tab (kept unchanged)
    return (
      <div className="rounded-3xl overflow-hidden p-3 bg-[var(--ruby-panel)] border border-[var(--ruby-border)]">
        <SongList songs={results} />
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      <div className="sticky top-0 z-20 bg-[#041a2d]/95 backdrop-blur-xl border-b border-[#1a3552] px-3.5 py-2.5 md:px-6 md:py-4">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setQuery?.('')}
            className="w-10 h-10 rounded-full bg-[#0f2b46] text-[#d5e2f2] flex items-center justify-center shrink-0"
            title="Clear search"
          >
            {ICON_ARROW_LEFT}
          </button>
          <div className="relative flex-1">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ea7c0]">
              {ICON_SEARCH}
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery?.(e.target.value)}
              placeholder="Search songs, artists, albums..."
              className="w-full h-11 rounded-full bg-[#0c2a47] border border-[#234668] text-[13.5px] text-white placeholder-[#6e85a0] pl-11 pr-10 outline-none focus:border-[#4dd8f3]"
            />
            <button
              onClick={() => setQuery?.('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8ea7c0] text-xl leading-none"
              title="Clear"
            >
              &times;
            </button>
          </div>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
          {query.trim()
            ? [
                pill('songs', `Songs (${results.length})`),
                pill('bgaudio', `BG Audio (${bgAudioResults.length})`),
                pill('artists', `Artists (${artistGroups.length})`),
                pill('albums', `Albums (${albumGroups.length})`),
              ]
            : [
                pill('all', 'All'),
                pill('songs', 'Songs'),
                pill('bgaudio', 'BG Audio'),
                pill('artists', 'Artists'),
                pill('albums', 'Albums'),
              ]}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 md:px-6 py-4 pb-36 md:pb-28">
        {query.trim() ? (
          renderSearchBody()
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-white">Recent searches</h2>
              <button
                onClick={() => {
                  setRecentSearches([]);
                  localStorage.removeItem(RECENT_SEARCHES_KEY);
                }}
                className="text-[#8ea7c0] text-sm"
              >
                Clear all
              </button>
            </div>
            <div className="space-y-3">
              {recentSearches.length === 0 ? (
                <div className="rounded-2xl bg-[#101a27] border border-[#1f2f45] px-4 py-4 text-[#8ea7c0] text-sm">
                  No recent searches yet.
                </div>
              ) : (
                recentSearches.map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl bg-[#101a27] border border-[#1f2f45] px-4 py-4 flex items-center justify-between cursor-pointer"
                    onClick={() => setQuery?.(item)}
                  >
                    <span className="text-[#d9e4ef]">{item}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setRecentSearches((prev) => {
                          const next = prev.filter((value) => value !== item);
                          localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
                          return next;
                        });
                      }}
                      className="text-[#8095ad] text-2xl leading-none"
                      title="Remove"
                    >
                      &times;
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
