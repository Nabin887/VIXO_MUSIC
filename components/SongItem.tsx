import React, { memo, useState } from 'react';
import { Song } from '../types';
import { usePlayer } from '../hooks/usePlayer';
import { ICON_PLAY } from '../constants';

interface SongItemProps {
  song: Song;
  index: number;
  playlist: Song[];
}

const SongItem: React.FC<SongItemProps> = ({ song, index, playlist }) => {
  const {
    playSong,
    currentSong,
    isPlaying,
    togglePlayPause,
    favorites,
    toggleFavorite,
    openAddToPlaylistModal,
  } = usePlayer();
  const [isHovered, setIsHovered] = useState(false);

  const isActive = currentSong?.id === song.id;
  const isLiked = favorites.some((s) => s.id === song.id);

  const handlePlay = () => {
    if (isActive) {
      togglePlayPause();
    } else {
      playSong(song, playlist);
    }
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`grid grid-cols-[24px_minmax(0,1fr)_auto] md:grid-cols-[28px_minmax(0,1.4fr)_minmax(0,1fr)_auto] gap-2.5 md:gap-4 items-center px-2 py-1.5 min-h-[54px] rounded-lg hover:bg-white/[0.06] cursor-pointer group transition-colors overflow-hidden ${isActive ? 'text-[#28e978] bg-white/[0.04]' : 'text-[#a1a1aa]'}`}
      onClick={handlePlay}
    >
      <div className="w-6 md:w-7 text-center text-[12px] font-medium tabular-nums shrink-0 flex items-center justify-center">
        {isHovered || isActive ? (
          <span className={isActive && isPlaying ? 'text-[#28e978] font-bold tracking-tighter' : 'text-white scale-75'}>
            {isActive && isPlaying ? 'II' : ICON_PLAY}
          </span>
        ) : (
          index + 1
        )}
      </div>

      <div className="flex items-center gap-2.5 md:gap-3.5 min-w-0 overflow-hidden">
        <img
          src={song.albumArtUrl}
          alt={song.title}
          loading="lazy"
          decoding="async"
          className="w-10 h-10 rounded-lg bg-[#0d1f33] object-cover shrink-0"
        />
        <div className="min-w-0 flex-1 overflow-hidden">
          <p className={`font-semibold text-[13.5px] md:text-[14px] tracking-tight leading-snug truncate ${isActive ? 'text-[#28e978]' : 'text-white'}`}>
            {song.title}
          </p>
          <p className="text-[12px] leading-tight truncate text-[#8ea7c0] group-hover:text-[#cfe1f5] transition-colors mt-0.5">
            {song.artist}
          </p>
        </div>
      </div>

      <div className="hidden md:block text-[12.5px] truncate min-w-0 text-[#8ca6c0]">
        {song.album}
      </div>

      <div className="flex items-center gap-1 md:gap-2 shrink-0 justify-end">
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(song);
          }}
          className={`p-1.5 rounded-full transition-colors ${isLiked ? 'text-[#28e978]' : 'text-[#7f9bb8] hover:text-white'}`}
          title={isLiked ? 'Remove from Liked Songs' : 'Like song'}
          aria-label={isLiked ? 'Unlike' : 'Like'}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            openAddToPlaylistModal(song);
          }}
          className="p-1.5 rounded-full text-[#7f9bb8] hover:text-[#63e1f6] hover:bg-white/10 transition-colors"
          title="Add to playlist"
          aria-label="Add to playlist"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>

        <span className="hidden sm:inline-block text-[12px] font-medium tabular-nums text-right min-w-[38px] pr-1 text-[#8ea7c0]">
          {song.duration}
        </span>
      </div>
    </div>
  );
};

export default memo(SongItem);
