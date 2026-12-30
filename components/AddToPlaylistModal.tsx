import React, { useState } from 'react';
import { usePlayer } from '../hooks/usePlayer';

const AddToPlaylistModal: React.FC = () => {
  const {
    playlistModalSong,
    closeAddToPlaylistModal,
    userPlaylists,
    createUserPlaylist,
    addSongToUserPlaylist,
    removeSongFromUserPlaylist,
    favorites,
    toggleFavorite,
  } = usePlayer();
  const [newName, setNewName] = useState('');

  if (!playlistModalSong) return null;

  const isLiked = favorites.some((s) => s.id === playlistModalSong.id);

  const handleCreateAndAdd = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    createUserPlaylist(trimmed, '', playlistModalSong);
    setNewName('');
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={closeAddToPlaylistModal}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#0a1b2e] border border-[#244466] shadow-2xl p-5 text-white max-h-[85dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold tracking-tight">Save to Library</h3>
          <button
            onClick={closeAddToPlaylistModal}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-lg leading-none text-[#a9c0d8]"
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#10243b] border border-white/5 mb-4 min-w-0">
          <img
            src={playlistModalSong.albumArtUrl}
            alt={playlistModalSong.title}
            className="w-12 h-12 rounded-xl object-cover shrink-0 bg-[#0b1929]"
          />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-sm truncate">{playlistModalSong.title}</p>
            <p className="text-xs text-[#8ea7c0] truncate">{playlistModalSong.artist}</p>
          </div>
        </div>

        <button
          onClick={() => toggleFavorite(playlistModalSong)}
          className={`flex items-center justify-between gap-3 w-full px-4 py-3 rounded-2xl border mb-3 transition-colors ${
            isLiked
              ? 'bg-[#103824] border-[#28e978]/70 text-[#85ffb5]'
              : 'bg-[#102236] border-white/10 hover:border-[#28e978]/50 text-white'
          }`}
        >
          <span className="flex items-center gap-3 font-medium text-sm">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1ce08a] to-[#07c871] flex items-center justify-center text-white">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5A5.5 5.5 0 0 1 7.5 3c1.74 0 3.41.81 4.5 2.09A6.07 6.07 0 0 1 16.5 3 5.5 5.5 0 0 1 22 8.5c0 3.78-3.4 6.86-8.55 11.5Z" />
              </svg>
            </span>
            Liked Songs
          </span>
          <span className="text-xs font-semibold">{isLiked ? 'Liked' : 'Add'}</span>
        </button>

        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 mb-4 min-h-[80px]">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#7f9bb8] px-1">Your Playlists</p>
          {userPlaylists.length === 0 ? (
            <p className="text-xs text-[#8ea7c0] px-1 py-3">
              No playlists yet. Create your first playlist below!
            </p>
          ) : (
            userPlaylists.map((pl) => {
              const inPlaylist = pl.songs.some((s) => s.id === playlistModalSong.id);
              return (
                <button
                  key={pl.id}
                  onClick={() =>
                    inPlaylist
                      ? removeSongFromUserPlaylist(pl.id, playlistModalSong.id)
                      : addSongToUserPlaylist(pl.id, playlistModalSong)
                  }
                  className={`flex items-center justify-between gap-3 w-full px-3.5 py-2.5 rounded-xl border transition-colors ${
                    inPlaylist
                      ? 'bg-[#123347] border-[#63e1f6]/70 text-white'
                      : 'bg-[#0f2033] border-white/5 hover:border-[#63e1f6]/40 text-[#d8e6f5]'
                  }`}
                >
                  <div className="min-w-0 text-left">
                    <p className="font-semibold text-sm truncate">{pl.name}</p>
                    <p className="text-[11px] text-[#8ea7c0]">{pl.songs.length} items</p>
                  </div>
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      inPlaylist ? 'bg-[#63e1f6] text-[#05263d]' : 'border border-white/30 text-white/70'
                    }`}
                  >
                    {inPlaylist ? '✓' : '+'}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <form onSubmit={handleCreateAndAdd} className="flex gap-2 pt-3 border-t border-white/10">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New playlist name..."
            className="flex-1 min-w-0 rounded-full bg-[#081523] border border-[#294866] px-4 py-2.5 text-sm text-white placeholder-[#7891aa] outline-none focus:border-[#63e1f6]"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="rounded-full bg-[#63e1f6] text-[#07314e] font-semibold px-4 py-2.5 text-sm whitespace-nowrap disabled:opacity-40"
          >
            Create
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddToPlaylistModal;
