import React, { useEffect, useState } from 'react';
import { Song } from '../types';
import { usePlayer } from '../hooks/usePlayer';
import { ICON_PLAY, ICON_SEARCH } from '../constants';
import { AUDIOBOOK_CATEGORIES, getPopularAudiobooks } from '../services/youtubeService';

const AudiobooksView: React.FC = () => {
  const { playSong, loadPlaylist } = usePlayer();
  const [category, setCategory] = useState<string>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [books, setBooks] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 400);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    getPopularAudiobooks(category, 18, debouncedSearch)
      .then((results) => {
        if (!cancelled) setBooks(results);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [category, debouncedSearch]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--ruby-border)] bg-[linear-gradient(135deg,#091d32,#1c2a44)] p-4 md:p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-[#63e1f6] uppercase tracking-[0.18em] text-[10px] font-semibold mb-0.5">
              Listen &amp; Learn
            </p>
            <h2 className="text-[22px] md:text-[28px] font-bold text-white tracking-tight">
              Audiobooks
            </h2>
            <p className="text-[#9ab4cf] text-[13px] mt-0.5">
              Full-length bestsellers, self-growth, thrillers &amp; classics.
            </p>
          </div>
          <label className="relative w-full md:w-80">
            <span className="sr-only">Search audiobooks</span>
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8ea7c0]">
              {ICON_SEARCH}
            </span>
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search audiobooks or authors..."
              className="w-full h-11 rounded-full bg-[#081a2c] border border-[#294866] pl-11 pr-9 text-sm text-white placeholder-[#7891aa] outline-none focus:border-[#63e1f6]"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8ea7c0] text-lg leading-none"
                title="Clear"
              >
                &times;
              </button>
            )}
          </label>
        </div>

        <div className="mt-5 flex gap-2 overflow-x-auto no-scrollbar">
          {AUDIOBOOK_CATEGORIES.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setCategory(item.id);
                setSearchInput('');
              }}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium border transition-colors ${
                category === item.id && !debouncedSearch
                  ? 'bg-[#63e1f6] text-[#07314e] border-[#63e1f6]'
                  : 'bg-[#16314d] text-[#c2d4e8] border-[#2d4965] hover:border-[#63e1f6]/60'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <section className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <p className="text-[#8eb3d2] uppercase tracking-[0.22em] text-[11px] mb-1">
              {debouncedSearch ? `Results for "${debouncedSearch}"` : 'Featured Titles'}
            </p>
            <h3 className="text-xl md:text-2xl font-bold text-white">Popular Audiobooks</h3>
          </div>
          {books.length > 0 && (
            <button
              onClick={() => loadPlaylist(books, true)}
              className="rounded-full bg-[#63e1f6] text-[#07314e] font-semibold px-5 py-2 text-sm hover:brightness-110 transition"
            >
              Play All
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="rounded-2xl bg-[#101e31] p-3 animate-pulse">
                <div className="w-full aspect-video rounded-xl bg-white/5 mb-3" />
                <div className="h-4 bg-white/10 rounded w-3/4 mb-2" />
                <div className="h-3 bg-white/5 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : books.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.map((book) => (
              <button
                key={book.id}
                onClick={() => playSong(book, books)}
                className="group rounded-2xl bg-[#101e31] border border-white/5 p-3 text-left hover:border-[#63e1f6]/60 hover:bg-[#142740] transition-all flex flex-col"
              >
                <div className="relative mb-3 overflow-hidden rounded-xl">
                  <img
                    src={book.albumArtUrl}
                    alt={book.title}
                    className="w-full aspect-video object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  {book.duration && book.duration !== '—' && (
                    <span className="absolute left-2 bottom-2 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white">
                      {book.duration}
                    </span>
                  )}
                  <span className="absolute right-2 bottom-2 w-10 h-10 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all shadow-lg">
                    {ICON_PLAY}
                  </span>
                </div>
                <p className="text-white font-semibold text-sm line-clamp-2 leading-snug">
                  {book.title}
                </p>
                <p className="text-[#8ca6c0] text-xs truncate mt-2">{book.artist}</p>
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-[#101e31] p-8 text-center text-[#8ca6c0]">
            No audiobooks found. Try another category or search term.
          </p>
        )}
      </section>
    </div>
  );
};

export default AudiobooksView;
