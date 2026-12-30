import React, { useEffect, useMemo, useState } from 'react';
import SongList from './SongList';
import { PodcastChannel, Song } from '../types';
import { usePlayer } from '../hooks/usePlayer';
import { ICON_PLAY, ICON_SEARCH } from '../constants';
import {
  getPodcastChannelEpisodes,
  getTopPodcasts,
  PODCAST_CATEGORIES,
  TOP_PODCAST_CHANNELS,
} from '../services/youtubeService';

const CHANNEL_GRADIENTS = [
  'from-cyan-500 to-blue-700',
  'from-emerald-500 to-teal-700',
  'from-purple-500 to-indigo-700',
  'from-amber-500 to-orange-700',
  'from-rose-500 to-pink-700',
  'from-sky-500 to-cyan-700',
];

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

const normalizeChannelKey = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, '');

const ChannelAvatar: React.FC<{
  name: string;
  src?: string;
  sizeClass?: string;
  index?: number;
}> = ({ name, src, sizeClass = 'w-full aspect-square', index = 0 }) => {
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
        className={`${sizeClass} rounded-2xl object-cover bg-[#101e31]`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-2xl bg-gradient-to-br ${CHANNEL_GRADIENTS[index % CHANNEL_GRADIENTS.length]} flex items-center justify-center text-white font-bold text-2xl select-none`}
    >
      {getInitials(name) || 'PC'}
    </div>
  );
};

interface PodcastsViewProps {
  initialChannel?: PodcastChannel | null;
  onClearInitialChannel?: () => void;
}

const PodcastsView: React.FC<PodcastsViewProps> = ({ initialChannel = null, onClearInitialChannel }) => {
  const { playSong, loadPlaylist } = usePlayer();
  const [category, setCategory] = useState<string>('all');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [episodes, setEpisodes] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState<PodcastChannel | null>(null);
  const [channelEpisodes, setChannelEpisodes] = useState<Song[]>([]);
  const [isChannelLoading, setIsChannelLoading] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 400);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    const load = async () => {
      try {
        const list = debouncedSearch
          ? await getTopPodcasts('search', 18, debouncedSearch)
          : await getTopPodcasts(category, 18);
        if (!cancelled) setEpisodes(list);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [category, debouncedSearch]);

  const displayedChannels = useMemo(() => {
    const baseChannels = category === 'all' || category === 'trending' || debouncedSearch
      ? TOP_PODCAST_CHANNELS
      : TOP_PODCAST_CHANNELS.filter(
          (ch) => ch.category.toLowerCase() === category.toLowerCase()
        );

    const avatarByArtist = new Map<string, string>();
    const discovered: PodcastChannel[] = [];
    const existingKeys = new Set(baseChannels.map((c) => normalizeChannelKey(c.name)));

    episodes.forEach((ep) => {
      const primaryArtist = ep.artist.split(/\s+and\s+|,\s*/i)[0]?.trim() || ep.artist;
      const key = normalizeChannelKey(primaryArtist);
      const image = ep.channelAvatarUrl || ep.albumArtUrl;
      if (image && !avatarByArtist.has(key)) {
        avatarByArtist.set(key, image);
      }

      if (key && !existingKeys.has(key) && discovered.length < 8) {
        existingKeys.add(key);
        discovered.push({
          id: `live-${key}`,
          name: primaryArtist,
          category: category === 'all' ? 'Trending' : category,
          description: 'Podcast channel',
          avatarUrl: image,
          searchQuery: `${primaryArtist} podcast full episode`,
        });
      }
    });

    const enrichedBase = baseChannels.map((channel) => {
      const key = normalizeChannelKey(channel.name);
      const matchedAvatar = Array.from(avatarByArtist.entries()).find(
        ([artistKey]) => artistKey.includes(key) || key.includes(artistKey)
      )?.[1];
      return matchedAvatar ? { ...channel, avatarUrl: matchedAvatar } : channel;
    });

    const queryLower = debouncedSearch.toLowerCase();
    const combined = debouncedSearch ? [...discovered, ...enrichedBase] : [...enrichedBase, ...discovered];
    return queryLower
      ? combined.filter(
          (ch) =>
            ch.name.toLowerCase().includes(queryLower) ||
            ch.category.toLowerCase().includes(queryLower) ||
            ch.description.toLowerCase().includes(queryLower)
        )
      : combined.slice(0, 12);
  }, [category, debouncedSearch, episodes]);

  const openChannel = async (channel: PodcastChannel) => {
    setSelectedChannel(channel);
    setIsChannelLoading(true);
    try {
      const results = await getPodcastChannelEpisodes(channel, 16);
      setChannelEpisodes(results);
    } finally {
      setIsChannelLoading(false);
    }
  };

  useEffect(() => {
    if (!initialChannel) return;
    openChannel(initialChannel);
    onClearInitialChannel?.();
  }, [initialChannel]);

  if (selectedChannel) {
    const heroAvatar = selectedChannel.avatarUrl || channelEpisodes[0]?.channelAvatarUrl || channelEpisodes[0]?.albumArtUrl;
    return (
      <section className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6 space-y-5">
        <button
          onClick={() => setSelectedChannel(null)}
          className="text-sm text-[#8eb3d2] hover:text-white transition-colors"
        >
          ← Back to Podcasts &amp; Shows
        </button>

        <div className="flex flex-col md:flex-row gap-5 items-start md:items-end rounded-2xl bg-[linear-gradient(135deg,#0c2238,#132e4a)] p-5 border border-white/5">
          <ChannelAvatar
            name={selectedChannel.name}
            src={heroAvatar}
            sizeClass="w-32 h-32 md:w-40 md:h-40 shrink-0 shadow-2xl"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[#63e1f6] uppercase tracking-[0.25em] text-[11px] font-semibold mb-2">
              Podcast Channel · {selectedChannel.category}
            </p>
            <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight truncate">
              {selectedChannel.name}
            </h2>
            <p className="text-[#9bb4cc] text-sm mt-2">{selectedChannel.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                onClick={() => channelEpisodes.length > 0 && loadPlaylist(channelEpisodes, true)}
                disabled={isChannelLoading || channelEpisodes.length === 0}
                className="rounded-full bg-[#63e1f6] text-[#07314e] font-semibold px-6 py-2.5 text-sm shadow-[0_8px_24px_rgba(99,225,246,0.3)] hover:brightness-110 disabled:opacity-50"
              >
                Play Latest Episode
              </button>
              <span className="text-xs text-[#8ca6c0]">
                {isChannelLoading ? 'Loading episodes...' : `${channelEpisodes.length} episodes`}
              </span>
            </div>
          </div>
        </div>

        {isChannelLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-9 h-9 border-4 border-[#63e1f6] border-t-transparent rounded-full animate-spin" />
            <p className="mt-3 text-sm text-[#8ca6c0]">Loading episodes from {selectedChannel.name}...</p>
          </div>
        ) : channelEpisodes.length > 0 ? (
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">All Episodes</h3>
            <SongList songs={channelEpisodes} />
          </div>
        ) : (
          <p className="rounded-2xl bg-[#101e31] p-8 text-center text-[#8ca6c0]">
            No episodes found right now. Try again in a moment.
          </p>
        )}
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--ruby-border)] bg-[linear-gradient(135deg,#091d32,#12324d)] p-4 md:p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-[#63e1f6] uppercase tracking-[0.18em] text-[10px] font-semibold mb-0.5">
              Discover Shows
            </p>
            <h2 className="text-[22px] md:text-[28px] font-bold text-white tracking-tight">
              Podcasts &amp; Shows
            </h2>
            <p className="text-[#9ab4cf] text-[13px] mt-0.5">
              Top episodes and popular podcast channels, ready to play.
            </p>
          </div>
          <label className="relative w-full md:w-80">
            <span className="sr-only">Search podcasts</span>
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8ea7c0]">
              {ICON_SEARCH}
            </span>
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search podcasts or channels..."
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
          {PODCAST_CATEGORIES.map((item) => (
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

      {/* Top Podcast Channels */}
      <section className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[#8eb3d2] uppercase tracking-[0.22em] text-[11px] mb-1">
              Popular Shows
            </p>
            <h3 className="text-xl md:text-2xl font-bold text-white">Top Podcast Channels</h3>
          </div>
          <span className="text-xs text-[#8ca6c0]">{displayedChannels.length} channels</span>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
          {displayedChannels.map((channel, index) => (
            <button
              key={channel.id}
              onClick={() => openChannel(channel)}
              className="group w-40 md:w-44 shrink-0 rounded-2xl bg-[#101e31] border border-white/5 p-3 text-left hover:border-[#63e1f6]/60 hover:bg-[#142740] transition-all"
            >
              <div className="relative mb-3">
                <ChannelAvatar
                  name={channel.name}
                  src={channel.avatarUrl}
                  sizeClass="w-full aspect-square"
                  index={index}
                />
                <span className="absolute right-2 bottom-2 w-9 h-9 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all shadow-lg">
                  {ICON_PLAY}
                </span>
              </div>
              <p className="text-white font-semibold text-sm truncate">{channel.name}</p>
              <p className="text-[#63e1f6] text-xs truncate mt-0.5">{channel.category}</p>
              <p className="text-[#8ca6c0] text-xs line-clamp-1 mt-0.5">{channel.description}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Top Podcast Episodes */}
      <section className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <p className="text-[#8eb3d2] uppercase tracking-[0.22em] text-[11px] mb-1">
              {debouncedSearch ? `Results for "${debouncedSearch}"` : 'Trending Now'}
            </p>
            <h3 className="text-xl md:text-2xl font-bold text-white">Top Podcast Episodes</h3>
          </div>
          {episodes.length > 0 && (
            <button
              onClick={() => loadPlaylist(episodes, true)}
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
        ) : episodes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {episodes.map((episode) => (
              <button
                key={episode.id}
                onClick={() => playSong(episode, episodes)}
                className="group rounded-2xl bg-[#101e31] border border-white/5 p-3 text-left hover:border-[#63e1f6]/60 hover:bg-[#142740] transition-all flex flex-col"
              >
                <div className="relative mb-3 overflow-hidden rounded-xl">
                  <img
                    src={episode.albumArtUrl}
                    alt={episode.title}
                    className="w-full aspect-video object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  {episode.duration && episode.duration !== '—' && (
                    <span className="absolute left-2 bottom-2 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white">
                      {episode.duration}
                    </span>
                  )}
                  <span className="absolute right-2 bottom-2 w-10 h-10 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all shadow-lg">
                    {ICON_PLAY}
                  </span>
                </div>
                <p className="text-white font-semibold text-sm line-clamp-2 leading-snug">
                  {episode.title}
                </p>
                <div className="mt-auto pt-2 flex items-center gap-2 min-w-0">
                  {episode.channelAvatarUrl && (
                    <img
                      src={episode.channelAvatarUrl}
                      alt={episode.artist}
                      className="w-5 h-5 rounded-full object-cover shrink-0 bg-[#1a2c44]"
                    />
                  )}
                  <p className="text-[#8ca6c0] text-xs truncate">{episode.artist}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl bg-[#101e31] p-8 text-center text-[#8ca6c0]">
            No podcasts found. Try another category or search term.
          </p>
        )}
      </section>
    </div>
  );
};

export default PodcastsView;
