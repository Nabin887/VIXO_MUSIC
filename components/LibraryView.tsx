import React, { useMemo, useRef, useState } from 'react';
import SongList from './SongList';
import { usePlayer } from '../hooks/usePlayer';
import { MediaType, SavedAlbum, SavedArtist, Song, UserPlaylist } from '../types';
import { inferMediaType } from '../utils/mediaType';
import { ICON_PLAY } from '../constants';

type LibraryTab = 'all' | 'playlists' | 'albums' | 'artists' | 'liked' | 'history';
type HistoryFilter = 'all' | MediaType;

const LibraryView: React.FC = () => {
  const {
    favorites,
    recentlyPlayed,
    clearHistory,
    userPlaylists,
    createUserPlaylist,
    deleteUserPlaylist,
    removeSongFromUserPlaylist,
    savedAlbums,
    toggleSaveAlbum,
    savedArtists,
    toggleSaveArtist,
    loadPlaylist,
    playSong,
  } = usePlayer();

  const localAudioInputRef = useRef<HTMLInputElement>(null);
  const handleLocalAudioPick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []) as File[];
    if (files.length === 0) return;
    const localSongs: Song[] = files.map((file, idx) => ({
      id: `local-${Date.now()}-${idx}-${file.name}`,
      videoId: '',
      title: file.name.replace(/\.[^/.]+$/, ''),
      artist: 'Device Audio',
      album: 'Local Files',
      albumArtUrl: '/vixo-512.png',
      duration: '—',
      previewUrl: null,
      audioUrl: URL.createObjectURL(file),
      source: 'local',
      mediaType: 'music',
    }));
    playSong(localSongs[0], localSongs);
    event.target.value = '';
  };

  const [tab, setTab] = useState<LibraryTab>('all');
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [selectedArtistId, setSelectedArtistId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const [playlistDesc, setPlaylistDesc] = useState('');

  const selectedPlaylist: UserPlaylist | null = useMemo(
    () => userPlaylists.find((pl) => pl.id === selectedPlaylistId) || null,
    [userPlaylists, selectedPlaylistId]
  );

  const selectedAlbum: SavedAlbum | null = useMemo(
    () => savedAlbums.find((album) => album.id === selectedAlbumId) || null,
    [savedAlbums, selectedAlbumId]
  );

  const selectedArtist: SavedArtist | null = useMemo(
    () => savedArtists.find((artist) => artist.id === selectedArtistId) || null,
    [savedArtists, selectedArtistId]
  );

  const historyBuckets = useMemo(() => {
    const music = recentlyPlayed.filter((s) => inferMediaType(s) === 'music');
    const podcast = recentlyPlayed.filter((s) => inferMediaType(s) === 'podcast');
    const audiobook = recentlyPlayed.filter((s) => inferMediaType(s) === 'audiobook');
    return { all: recentlyPlayed, music, podcast, audiobook };
  }, [recentlyPlayed]);

  const filteredHistory = historyBuckets[historyFilter];

  const handleCreatePlaylist = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = playlistName.trim();
    if (!trimmed) return;
    const created = createUserPlaylist(trimmed, playlistDesc);
    setPlaylistName('');
    setPlaylistDesc('');
    setShowCreateForm(false);
    setSelectedPlaylistId(created.id);
    setSelectedAlbumId(null);
    setSelectedArtistId(null);
  };

  // Saved Album Detail View
  if (selectedAlbum) {
    return (
      <div className="p-4 md:p-8 pb-44 md:pb-36 space-y-5">
        <button
          onClick={() => setSelectedAlbumId(null)}
          className="text-sm text-[#8eb3d2] hover:text-white transition-colors"
        >
          &larr; Back to Library
        </button>

        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-end rounded-3xl border border-[var(--ruby-border)] bg-[linear-gradient(135deg,#0c2238,#1b2c4e)] p-5">
          <img
            src={selectedAlbum.coverUrl}
            alt={selectedAlbum.name}
            className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover shadow-2xl shrink-0 bg-[#0b1929]"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[#63e1f6] uppercase tracking-[0.22em] text-[11px] font-semibold mb-1">
              Saved Album
            </p>
            <h2 className="text-2xl md:text-4xl font-bold text-white truncate">
              {selectedAlbum.name}
            </h2>
            <p className="text-[#9ab4cf] text-sm mt-1 truncate">
              {selectedAlbum.artist} &middot; {selectedAlbum.songs.length} songs
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                onClick={() => selectedAlbum.songs.length > 0 && loadPlaylist(selectedAlbum.songs, true)}
                disabled={selectedAlbum.songs.length === 0}
                className="rounded-full bg-[#63e1f6] text-[#07314e] font-semibold px-6 py-2.5 text-sm disabled:opacity-40"
              >
                Play Album
              </button>
              <button
                onClick={() => {
                  toggleSaveAlbum({
                    id: selectedAlbum.id,
                    name: selectedAlbum.name,
                    artist: selectedAlbum.artist,
                    coverUrl: selectedAlbum.coverUrl,
                    songs: selectedAlbum.songs,
                  });
                  setSelectedAlbumId(null);
                }}
                className="rounded-full bg-red-500/15 border border-red-400/40 text-red-200 font-medium px-4 py-2.5 text-sm hover:bg-red-500/25"
              >
                Remove from Library
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-3 md:p-4">
          <SongList songs={selectedAlbum.songs} />
        </div>
      </div>
    );
  }

  // Saved Artist Detail View
  if (selectedArtist) {
    return (
      <div className="p-4 md:p-8 pb-44 md:pb-36 space-y-5">
        <button
          onClick={() => setSelectedArtistId(null)}
          className="text-sm text-[#8eb3d2] hover:text-white transition-colors"
        >
          &larr; Back to Library
        </button>

        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-end rounded-3xl border border-[var(--ruby-border)] bg-[linear-gradient(135deg,#0c2238,#13324a)] p-5">
          {selectedArtist.avatarUrl || selectedArtist.songs[0]?.albumArtUrl ? (
            <img
              src={selectedArtist.avatarUrl || selectedArtist.songs[0]?.albumArtUrl}
              alt={selectedArtist.name}
              className="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover shadow-2xl shrink-0 border-2 border-[#28e978]/50 bg-[#0b1929]"
            />
          ) : (
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-gradient-to-br from-[#28e978] to-[#0ea5e9] flex items-center justify-center text-[#04241a] font-black text-4xl shrink-0">
              {selectedArtist.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-[#28e978] uppercase tracking-[0.22em] text-[11px] font-semibold mb-1">
              Followed Artist / Channel
            </p>
            <h2 className="text-2xl md:text-4xl font-bold text-white truncate">
              {selectedArtist.name}
            </h2>
            <p className="text-[#9ab4cf] text-sm mt-1">
              {selectedArtist.songs.length} saved songs
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                onClick={() => selectedArtist.songs.length > 0 && loadPlaylist(selectedArtist.songs, true)}
                disabled={selectedArtist.songs.length === 0}
                className="rounded-full bg-[#63e1f6] text-[#07314e] font-semibold px-6 py-2.5 text-sm disabled:opacity-40"
              >
                Play All
              </button>
              <button
                onClick={() => {
                  toggleSaveArtist({
                    id: selectedArtist.id,
                    name: selectedArtist.name,
                    avatarUrl: selectedArtist.avatarUrl,
                    songs: selectedArtist.songs,
                  });
                  setSelectedArtistId(null);
                }}
                className="rounded-full bg-red-500/15 border border-red-400/40 text-red-200 font-medium px-4 py-2.5 text-sm hover:bg-red-500/25"
              >
                Unfollow Artist
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-3 md:p-4">
          <SongList songs={selectedArtist.songs} />
        </div>
      </div>
    );
  }

  // Saved / User Playlist Detail View
  if (selectedPlaylist) {
    const cover = selectedPlaylist.coverUrl || selectedPlaylist.songs[0]?.albumArtUrl;
    return (
      <div className="p-4 md:p-8 pb-44 md:pb-36 space-y-5">
        <button
          onClick={() => setSelectedPlaylistId(null)}
          className="text-sm text-[#8eb3d2] hover:text-white transition-colors"
        >
          &larr; Back to Library
        </button>

        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-end rounded-3xl border border-[var(--ruby-border)] bg-[linear-gradient(135deg,#0c2238,#13324a)] p-5">
          {cover ? (
            <img
              src={cover}
              alt={selectedPlaylist.name}
              className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover shadow-2xl shrink-0 bg-[#0b1929]"
            />
          ) : (
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-gradient-to-br from-[#28e978] to-[#0ea5e9] flex items-center justify-center text-[#04241a] font-black text-4xl shrink-0">
              {selectedPlaylist.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-[#63e1f6] uppercase tracking-[0.22em] text-[11px] font-semibold mb-1">
              {selectedPlaylist.author ? `Playlist · ${selectedPlaylist.author}` : 'Playlist'}
            </p>
            <h2 className="text-2xl md:text-4xl font-bold text-white truncate">
              {selectedPlaylist.name}
            </h2>
            {selectedPlaylist.description && (
              <p className="text-[#9ab4cf] text-sm mt-1">{selectedPlaylist.description}</p>
            )}
            <p className="text-[#8ca6c0] text-xs mt-2">
              {selectedPlaylist.songs.length} items
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                onClick={() =>
                  selectedPlaylist.songs.length > 0 && loadPlaylist(selectedPlaylist.songs, true)
                }
                disabled={selectedPlaylist.songs.length === 0}
                className="rounded-full bg-[#63e1f6] text-[#07314e] font-semibold px-6 py-2.5 text-sm disabled:opacity-40"
              >
                Play All
              </button>
              <button
                onClick={() => {
                  deleteUserPlaylist(selectedPlaylist.id);
                  setSelectedPlaylistId(null);
                }}
                className="rounded-full bg-red-500/15 border border-red-400/40 text-red-200 font-medium px-4 py-2.5 text-sm hover:bg-red-500/25"
              >
                Remove Playlist
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-3 md:p-4">
          {selectedPlaylist.songs.length === 0 ? (
            <p className="text-center text-[#8ca6c0] text-sm py-10 px-4">
              This playlist is empty. Tap the <strong>+</strong> button on any song, podcast, or audiobook to add it here!
            </p>
          ) : (
            <>
              <SongList songs={selectedPlaylist.songs} />
              <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap gap-2">
                {selectedPlaylist.songs.map((song) => (
                  <button
                    key={`rm-${song.id}`}
                    onClick={() => removeSongFromUserPlaylist(selectedPlaylist.id, song.id)}
                    className="text-[11px] rounded-full bg-white/5 hover:bg-red-500/20 text-[#9cb2ca] hover:text-red-200 px-3 py-1 transition-colors truncate max-w-[200px]"
                    title={`Remove ${song.title}`}
                  >
                    &times; {song.title}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3.5 md:p-6 pb-36 md:pb-28 space-y-5">
      {/* Header + Create Playlist Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[#63e1f6] uppercase tracking-[0.18em] text-[10px] font-semibold mb-0.5">
            Your Collection
          </p>
          <h1 className="text-[22px] md:text-[28px] font-bold text-white tracking-tight">Library</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => localAudioInputRef.current?.click()}
            className="rounded-full bg-[#16314d] border border-[#63e1f6]/50 hover:border-[#63e1f6] text-[#9defff] font-semibold px-4 py-2 text-[13px] transition"
            title="Play MP3/M4A files from your device with full background playback"
          >
            + Play Device MP3
          </button>
          <input
            ref={localAudioInputRef}
            type="file"
            accept="audio/*"
            multiple
            onChange={handleLocalAudioPick}
            className="hidden"
          />
          <button
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="rounded-full bg-[#28e978] hover:bg-[#3bf288] text-[#02190c] font-bold px-4 py-2 text-[13px] shadow-[0_6px_20px_rgba(40,233,120,0.25)] transition"
          >
            {showCreateForm ? 'Cancel' : '+ Create Playlist'}
          </button>
        </div>
      </div>

      {/* Inline Create Playlist Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreatePlaylist}
          className="rounded-3xl border border-[#28e978]/50 bg-[#0a2117] p-4 md:p-5 space-y-3"
        >
          <h2 className="text-base font-bold text-white">Create New Playlist</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              value={playlistName}
              onChange={(e) => setPlaylistName(e.target.value)}
              placeholder="Playlist name (e.g. Gym Mix, Night Chill)"
              className="w-full rounded-xl bg-[#07150f] border border-[#24593c] px-4 py-2.5 text-sm text-white placeholder-[#7ca38f] outline-none focus:border-[#28e978]"
              required
            />
            <input
              value={playlistDesc}
              onChange={(e) => setPlaylistDesc(e.target.value)}
              placeholder="Short description (optional)"
              className="w-full rounded-xl bg-[#07150f] border border-[#24593c] px-4 py-2.5 text-sm text-white placeholder-[#7ca38f] outline-none focus:border-[#28e978]"
            />
          </div>
          <button
            type="submit"
            disabled={!playlistName.trim()}
            className="rounded-full bg-[#28e978] text-[#02190c] font-bold px-6 py-2 text-sm disabled:opacity-40"
          >
            Save Playlist
          </button>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {([
          { id: 'all', label: 'All' },
          { id: 'playlists', label: `Playlists (${userPlaylists.length})` },
          { id: 'albums', label: `Albums (${savedAlbums.length})` },
          { id: 'artists', label: `Artists (${savedArtists.length})` },
          { id: 'liked', label: `Liked Songs (${favorites.length})` },
          { id: 'history', label: `History (${recentlyPlayed.length})` },
        ] as const).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] font-semibold border transition-colors ${
              tab === item.id
                ? 'bg-white text-[#071829] border-white'
                : 'bg-[#152232] border-[#26384e] text-[#d8e3f1] hover:border-[#63e1f6]/60'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Playlists & Liked Songs Cards */}
      {(tab === 'all' || tab === 'playlists') && (
        <section className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6 space-y-4">
          <h2 className="text-lg md:text-xl font-bold text-white">Playlists &amp; Favorites</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* Pinned Liked Songs Card */}
            <button
              onClick={() => setTab('liked')}
              className="group flex items-center gap-3.5 rounded-2xl bg-[linear-gradient(135deg,#0f3f2a,#0e2d3f)] border border-[#28e978]/30 hover:border-[#28e978] p-3.5 text-left transition-all"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#1ce08a] to-[#07c871] flex items-center justify-center text-white shrink-0 shadow-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5A5.5 5.5 0 0 1 7.5 3c1.74 0 3.41.81 4.5 2.09A6.07 6.07 0 0 1 16.5 3 5.5 5.5 0 0 1 22 8.5c0 3.78-3.4 6.86-8.55 11.5Z" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-white font-bold truncate">Liked Songs</p>
                <p className="text-xs text-[#9de6bc]">{favorites.length} saved items</p>
              </div>
              {favorites.length > 0 && (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    loadPlaylist(favorites, true);
                  }}
                  className="w-9 h-9 rounded-full bg-[#28e978] text-[#032010] flex items-center justify-center shrink-0 hover:scale-105 transition"
                  title="Play Liked Songs"
                >
                  {ICON_PLAY}
                </span>
              )}
            </button>

            {/* User Created & Saved Artist/Album Playlists */}
            {userPlaylists.map((pl) => {
              const cover = pl.coverUrl || pl.songs[0]?.albumArtUrl;
              return (
                <div
                  key={pl.id}
                  onClick={() => setSelectedPlaylistId(pl.id)}
                  className="group cursor-pointer flex items-center gap-3.5 rounded-2xl bg-[#101e31] border border-white/5 hover:border-[#63e1f6]/60 p-3.5 transition-all"
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={pl.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#0b1929]"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500/80 to-indigo-600/80 flex items-center justify-center text-white font-bold text-xl shrink-0">
                      {pl.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-white font-semibold truncate">{pl.name}</p>
                    <p className="text-xs text-[#8ca6c0] truncate">
                      {pl.author ? `${pl.author} · ` : ''}
                      {pl.songs.length} items
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (pl.songs.length > 0) loadPlaylist(pl.songs, true);
                    }}
                    disabled={pl.songs.length === 0}
                    className="w-9 h-9 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center shrink-0 disabled:opacity-30 hover:scale-105 transition"
                    title="Play playlist"
                  >
                    {ICON_PLAY}
                  </button>
                </div>
              );
            })}

            {/* Quick Add Card */}
            <button
              onClick={() => setShowCreateForm(true)}
              className="flex items-center gap-3.5 rounded-2xl bg-[#0e1b2c] border border-dashed border-[#2c4a6b] hover:border-[#28e978] p-3.5 text-left transition-all"
            >
              <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center text-[#28e978] text-2xl font-light shrink-0">
                +
              </div>
              <div className="min-w-0">
                <p className="text-white font-semibold truncate">New Playlist</p>
                <p className="text-xs text-[#8ca6c0] truncate">Save songs, podcasts &amp; books</p>
              </div>
            </button>
          </div>
        </section>
      )}

      {/* Saved Albums */}
      {(tab === 'all' || tab === 'albums') && (
        <section className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6 space-y-4">
          <h2 className="text-lg md:text-xl font-bold text-white">Saved Albums</h2>
          {savedAlbums.length === 0 ? (
            <p className="text-sm text-[#8ca6c0] py-4">
              No saved albums yet. Open an album in Search or Home and tap <strong>Save Album</strong>.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {savedAlbums.map((album) => (
                <div
                  key={album.id}
                  onClick={() => setSelectedAlbumId(album.id)}
                  className="group cursor-pointer rounded-2xl bg-[#101e31] border border-white/5 hover:border-[#63e1f6]/60 p-3 transition-all"
                >
                  <div className="relative mb-2.5 overflow-hidden rounded-xl">
                    <img
                      src={album.coverUrl}
                      alt={album.name}
                      className="w-full aspect-square object-cover bg-[#0b1929]"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (album.songs.length > 0) loadPlaylist(album.songs, true);
                      }}
                      className="absolute right-2 bottom-2 w-9 h-9 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg"
                      title="Play album"
                    >
                      {ICON_PLAY}
                    </button>
                  </div>
                  <p className="text-white font-semibold text-sm truncate">{album.name}</p>
                  <p className="text-[#8ca6c0] text-xs truncate mt-0.5">
                    {album.artist} &middot; {album.songs.length} songs
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Saved / Followed Artists */}
      {(tab === 'all' || tab === 'artists') && (
        <section className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6 space-y-4">
          <h2 className="text-lg md:text-xl font-bold text-white">Followed Artists &amp; Channels</h2>
          {savedArtists.length === 0 ? (
            <p className="text-sm text-[#8ca6c0] py-4">
              No followed artists yet. Open an artist in Search or Home and tap <strong>Follow Artist</strong>.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
              {savedArtists.map((artist) => (
                <div
                  key={artist.id}
                  onClick={() => setSelectedArtistId(artist.id)}
                  className="group cursor-pointer rounded-2xl bg-[#101e31] border border-white/5 hover:border-[#28e978]/60 p-3.5 text-center transition-all flex flex-col items-center"
                >
                  <div className="relative mb-2.5 w-full max-w-[120px]">
                    {artist.avatarUrl || artist.songs[0]?.albumArtUrl ? (
                      <img
                        src={artist.avatarUrl || artist.songs[0]?.albumArtUrl}
                        alt={artist.name}
                        className="w-full aspect-square rounded-full object-cover bg-[#0b1929]"
                      />
                    ) : (
                      <div className="w-full aspect-square rounded-full bg-gradient-to-br from-[#28e978] to-[#0ea5e9] flex items-center justify-center text-[#032010] font-black text-2xl">
                        {artist.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (artist.songs.length > 0) loadPlaylist(artist.songs, true);
                      }}
                      className="absolute right-1 bottom-1 w-9 h-9 rounded-full bg-[#28e978] text-[#032010] flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg"
                      title="Play artist"
                    >
                      {ICON_PLAY}
                    </button>
                  </div>
                  <p className="text-white font-semibold text-sm truncate w-full">{artist.name}</p>
                  <p className="text-[#8ca6c0] text-xs mt-0.5">{artist.songs.length} songs</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Liked Songs List */}
      {tab === 'liked' && (
        <section className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-3 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 px-1">
            <div>
              <h2 className="text-xl font-bold text-white">Liked Songs</h2>
              <p className="text-xs text-[#8ca6c0]">{favorites.length} liked tracks</p>
            </div>
            {favorites.length > 0 && (
              <button
                onClick={() => loadPlaylist(favorites, true)}
                className="rounded-full bg-[#28e978] text-[#02190c] font-bold px-5 py-2 text-sm"
              >
                Play All
              </button>
            )}
          </div>
          {favorites.length === 0 ? (
            <p className="text-center text-[#8ca6c0] text-sm py-10">
              No liked songs yet. Tap the heart icon on any song to save it here!
            </p>
          ) : (
            <SongList songs={favorites} />
          )}
        </section>
      )}

      {/* History (All / Music / Podcasts / Audiobooks) */}
      {(tab === 'all' || tab === 'history') && (
        <section className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-3 md:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div>
              <p className="text-[#8eb3d2] uppercase tracking-[0.22em] text-[11px] mb-1">
                Listening History
              </p>
              <h2 className="text-xl font-bold text-white">Music, Podcasts &amp; Audiobooks</h2>
            </div>
            {filteredHistory.length > 0 && (
              <button
                onClick={() => clearHistory(historyFilter)}
                className="text-xs rounded-full bg-white/5 hover:bg-red-500/20 text-[#9db4cc] hover:text-red-200 px-3.5 py-1.5 transition-colors"
              >
                Clear {historyFilter === 'all' ? 'All' : historyFilter}
              </button>
            )}
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar px-1">
            {([
              { id: 'all', label: `All (${historyBuckets.all.length})` },
              { id: 'music', label: `Music (${historyBuckets.music.length})` },
              { id: 'podcast', label: `Podcasts (${historyBuckets.podcast.length})` },
              { id: 'audiobook', label: `Audiobooks (${historyBuckets.audiobook.length})` },
            ] as const).map((item) => (
              <button
                key={item.id}
                onClick={() => setHistoryFilter(item.id)}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors ${
                  historyFilter === item.id
                    ? 'bg-[#63e1f6] text-[#07314e] border-[#63e1f6]'
                    : 'bg-[#12263d] text-[#b6cae0] border-[#294462] hover:border-[#63e1f6]/50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {filteredHistory.length === 0 ? (
            <p className="text-center text-[#8ca6c0] text-sm py-10 px-4">
              No {historyFilter === 'all' ? '' : `${historyFilter} `}history yet. Play something and it will show up here!
            </p>
          ) : (
            <SongList songs={filteredHistory} />
          )}
        </section>
      )}
    </div>
  );
};

export default LibraryView;
