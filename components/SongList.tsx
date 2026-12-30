import React from 'react';
import { Song } from '../types';
import SongItem from './SongItem';
import { ICON_CLOCK } from '../constants';

interface SongListProps {
  songs: Song[];
}

const SongList: React.FC<SongListProps> = ({ songs }) => {
  if (!songs || songs.length === 0) {
    return <p className="text-zinc-500 italic p-4 text-center">Your queue is currently empty.</p>;
  }

  return (
    <div className="w-full overflow-hidden">
      <div className="grid grid-cols-[24px_minmax(0,1fr)_auto] md:grid-cols-[28px_minmax(0,1.4fr)_minmax(0,1fr)_auto] gap-2.5 md:gap-4 text-[#7c94ad] text-[10px] border-b border-white/5 pb-2 mb-1.5 uppercase tracking-[0.14em] font-semibold px-2">
        <div className="text-center">#</div>
        <div>Title</div>
        <div className="hidden md:block">Album</div>
        <div className="flex justify-end pr-1">{ICON_CLOCK}</div>
      </div>
      <div className="flex flex-col gap-0.5">
        {songs.map((song, index) => (
          <SongItem key={`${song.id}-${index}`} song={song} index={index} playlist={songs} />
        ))}
      </div>
    </div>
  );
};

export default SongList;
