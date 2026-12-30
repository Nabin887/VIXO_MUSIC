import React, { useMemo, useState } from 'react';
import { PodcastChannel, Song } from '../types';
import { usePlayer } from '../hooks/usePlayer';
import { ICON_PLAY } from '../constants';
import { TOP_PODCAST_CHANNELS } from '../services/youtubeService';

interface HomeAllViewProps {
  latestMusic: Song[];
  bgAudioTracks?: Song[];
  podcasts: Song[];
  audiobooks: Song[];
  isLoading: boolean;
  activeMix: string;
  isMixLoading: boolean;
  onSelectMix: (mode: string, autoPlay?: boolean) => void;
  onOpenTab: (tab: 'music' | 'podcasts' | 'audiobooks') => void;
  onOpenPodcastChannel: (channel: PodcastChannel) => void;
}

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

const normalizeKey = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

const ChannelThumb: React.FC<{ name: string; src?: string; index: number }> = ({ name, src, index }) => {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setFailed(true)}
        className="w-full aspect-square rounded-2xl object-cover bg-[#101e31]"
      />
    );
  }
  return (
    <div
      className={`w-full aspect-square rounded-2xl bg-gradient-to-br ${CHANNEL_GRADIENTS[index % CHANNEL_GRADIENTS.length]} flex items-center justify-center text-white font-bold text-2xl select-none`}
    >
      {getInitials(name) || 'PC'}
    </div>
  );
};

const MediaShelf: React.FC<{
  eyebrow: string;
  title: string;
  items: Song[];
  isLoading: boolean;
  onShowAll: () => void;
  onPlay: (item: Song, list: Song[]) => void;
  badgeText?: string;
}> = ({ eyebrow, title, items, isLoading, onShowAll, onPlay, badgeText }) => (
  <section className="rounded-2xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-5">
    <div className="flex items-end justify-between gap-3 mb-3.5">
      <div>
        <p className="text-[#8eb3d2] uppercase tracking-[0.18em] text-[10px] font-semibold mb-0.5">{eyebrow}</p>
        <h2 className="text-[18px] md:text-[21px] font-bold text-white tracking-tight">{title}</h2>
      </div>
      <button
        onClick={onShowAll}
        className="text-xs font-semibold text-[#8eb3d2] hover:text-white transition-colors whitespace-nowrap"
      >
        Show all
      </button>
    </div>

    {isLoading && items.length === 0 ? (
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="w-44 sm:w-48 md:w-52 shrink-0 rounded-xl bg-[#101e31] p-2.5 animate-pulse">
            <div className="w-full aspect-video rounded-lg bg-white/5 mb-2.5" />
            <div className="h-3.5 bg-white/10 rounded w-3/4 mb-1.5" />
            <div className="h-3 bg-white/5 rounded w-1/2" />
          </div>
        ))}
      </div>
    ) : items.length > 0 ? (
      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1.5">
        {items.slice(0, 12).map((item) => (
          <button
            key={item.id}
            onClick={() => onPlay(item, items)}
            className="group w-44 sm:w-48 md:w-52 shrink-0 rounded-xl bg-[#101e31] border border-white/5 p-2.5 text-left hover:border-[#63e1f6]/60 hover:bg-[#142740] transition-all flex flex-col"
          >
            <div className="relative mb-2.5 overflow-hidden rounded-lg">
              <img
                src={item.albumArtUrl}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className="w-full aspect-video object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              {badgeText && (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-black/75 px-2 py-0.5 text-[9.5px] font-semibold text-[#63e1f6] uppercase tracking-wider">
                  {badgeText}
                </span>
              )}
              {item.duration && item.duration !== '—' && (
                <span className="absolute left-1.5 bottom-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">
                  {item.duration}
                </span>
              )}
              <span className="absolute right-1.5 bottom-1.5 w-8 h-8 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all shadow-lg">
                {ICON_PLAY}
              </span>
            </div>
            <p className="text-white font-semibold text-[13px] line-clamp-2 leading-snug tracking-tight">{item.title}</p>
            <div className="mt-auto pt-1.5 flex items-center gap-1.5 min-w-0">
              {item.channelAvatarUrl && (
                <img
                  src={item.channelAvatarUrl}
                  alt={item.artist}
                  className="w-4 h-4 rounded-full object-cover shrink-0 bg-[#1a2c44]"
                />
              )}
              <p className="text-[#8ca6c0] text-[11.5px] truncate">{item.artist}</p>
            </div>
          </button>
        ))}
      </div>
    ) : (
      <p className="rounded-2xl bg-[#101e31] p-6 text-center text-[#8ca6c0] text-sm">
        No suggestions available right now.
      </p>
    )}
  </section>
);

const HomeAllView: React.FC<HomeAllViewProps> = ({
  latestMusic,
  bgAudioTracks = [],
  podcasts,
  audiobooks,
  isLoading,
  activeMix,
  isMixLoading,
  onSelectMix,
  onOpenTab,
  onOpenPodcastChannel,
}) => {
  const { playSong, recentlyPlayed } = usePlayer();

  // Spotify-style top quick-pick compact cards combining music, podcasts, audiobooks & recents
  const quickPicks = useMemo(() => {
    const picks: { item: Song; context: Song[]; tag: string }[] = [];
    const seen = new Set<string>();
    const add = (item: Song | undefined, context: Song[], tag: string) => {
      if (!item || seen.has(item.id) || picks.length >= 6) return;
      seen.add(item.id);
      picks.push({ item, context, tag });
    };
    add(latestMusic[0], latestMusic, 'Music');
    add(latestMusic[1], latestMusic, 'Latest Hit');
    add(podcasts[0], podcasts, 'Podcast');
    add(audiobooks[0], audiobooks, 'Audiobook');
    add(podcasts[1], podcasts, 'Top Show');
    add(recentlyPlayed[0], recentlyPlayed, 'Recent');
    add(latestMusic[2], latestMusic, 'Music');
    add(audiobooks[1], audiobooks, 'Audiobook');
    return picks;
  }, [latestMusic, podcasts, audiobooks, recentlyPlayed]);

  // Enrich top podcast channels with live avatars from podcast episodes
  const topChannels = useMemo(() => {
    const avatarByArtist = new Map<string, string>();
    const discovered: PodcastChannel[] = [];
    const existingKeys = new Set(TOP_PODCAST_CHANNELS.map((ch) => normalizeKey(ch.name)));

    podcasts.forEach((ep) => {
      const primary = ep.artist.split(/\s+and\s+|,\s*/i)[0]?.trim() || ep.artist;
      const key = normalizeKey(primary);
      const image = ep.channelAvatarUrl || ep.albumArtUrl;
      if (image && !avatarByArtist.has(key)) avatarByArtist.set(key, image);
      if (key && !existingKeys.has(key) && discovered.length < 4) {
        existingKeys.add(key);
        discovered.push({
          id: `home-ch-${key}`,
          name: primary,
          category: 'Podcast',
          description: 'Trending show',
          avatarUrl: image,
          searchQuery: `${primary} podcast full episode`,
        });
      }
    });

    const enriched = TOP_PODCAST_CHANNELS.map((ch) => {
      const key = normalizeKey(ch.name);
      const matchedAvatar = Array.from(avatarByArtist.entries()).find(
        ([artistKey]) => artistKey.includes(key) || key.includes(artistKey)
      )?.[1];
      return matchedAvatar ? { ...ch, avatarUrl: matchedAvatar } : ch;
    });

    return [...enriched, ...discovered].slice(0, 10);
  }, [podcasts]);

  return (
    <div className="space-y-6">
      {/* Spotify-style top quick-pick compact grid */}
      <section>
        {isLoading && quickPicks.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-16 rounded-xl bg-[#101e31] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {quickPicks.map(({ item, context, tag }) => (
              <button
                key={`quick-${item.id}`}
                onClick={() => playSong(item, context)}
                className="group flex items-center gap-3 rounded-xl bg-[#102033]/90 hover:bg-[#19324d] border border-white/5 hover:border-[#63e1f6]/50 overflow-hidden pr-3 text-left transition-all"
              >
                <img
                  src={item.albumArtUrl}
                  alt={item.title}
                  className="w-20 h-16 object-cover shrink-0 bg-[#0b1929]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-wider text-[#63e1f6] font-semibold">
                    {tag}
                  </p>
                  <p className="text-white font-semibold text-sm truncate">{item.title}</p>
                </div>
                <span className="w-9 h-9 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center shrink-0 opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all shadow-lg">
                  {ICON_PLAY}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Location + Activity Mix */}
      <div className="rounded-2xl border border-[var(--ruby-border)] bg-[linear-gradient(135deg,#0a1a2f,#0f2942)] p-4 md:p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[#8eb3d2] uppercase tracking-[0.18em] text-[10px] font-semibold mb-1.5">
              Location + Activity Mix
            </p>
            <p className="text-white text-[18px] md:text-[22px] font-bold tracking-tight mb-3 capitalize">
              Detected mode: {activeMix}
            </p>
          </div>
          <button
            onClick={() => onSelectMix(activeMix, true)}
            disabled={isMixLoading}
            className="rounded-full bg-[#63e1f6] text-[#0a2a44] font-semibold px-5 py-2 text-[13px] shadow-[0_8px_24px_rgba(99,225,246,0.28)] hover:brightness-110 transition disabled:opacity-60 whitespace-nowrap"
          >
            {isMixLoading ? 'Loading...' : 'Play Mix'}
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {['home', 'gym', 'driving', 'traveling'].map((mode) => (
            <button
              key={mode}
              onClick={() => onSelectMix(mode)}
              disabled={isMixLoading}
              className={`rounded-full px-4 py-1.5 text-[12.5px] font-medium capitalize border transition-colors disabled:opacity-60 ${
                activeMix === mode
                  ? 'bg-[#63e1f6] text-[#07314e] border-[#63e1f6] font-semibold'
                  : 'bg-[#16314d] text-[#b6cae0] border-[#2d4965]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* True Background Audio Shelf (MP3 / Screen-Off Ready) */}
      {bgAudioTracks.length > 0 && (
        <MediaShelf
          eyebrow="Screen-Off & Minimized Ready"
          title="Background Audio Mix"
          items={bgAudioTracks}
          isLoading={isLoading}
          onShowAll={() => onOpenTab('music')}
          onPlay={playSong}
          badgeText="BG Audio"
        />
      )}

      {/* Latest & Trending Music Shelf */}
      <MediaShelf
        eyebrow="Fresh Picks"
        title="Latest & Trending Music"
        items={latestMusic}
        isLoading={isLoading}
        onShowAll={() => onOpenTab('music')}
        onPlay={playSong}
        badgeText="Music"
      />

      {/* Top Podcast Channels Shelf */}
      <section className="rounded-3xl border border-[var(--ruby-border)] bg-[var(--ruby-panel)] p-4 md:p-6">
        <div className="flex items-end justify-between gap-3 mb-4">
          <div>
            <p className="text-[#8eb3d2] uppercase tracking-[0.22em] text-[11px] mb-1">
              Shows You Might Like
            </p>
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
              Top Podcast Channels
            </h2>
          </div>
          <button
            onClick={() => onOpenTab('podcasts')}
            className="text-xs md:text-sm font-semibold text-[#8eb3d2] hover:text-white transition-colors whitespace-nowrap"
          >
            Show all
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
          {topChannels.map((channel, index) => (
            <button
              key={channel.id}
              onClick={() => onOpenPodcastChannel(channel)}
              className="group w-36 md:w-44 shrink-0 rounded-2xl bg-[#101e31] border border-white/5 p-3 text-left hover:border-[#63e1f6]/60 hover:bg-[#142740] transition-all"
            >
              <div className="relative mb-3">
                <ChannelThumb name={channel.name} src={channel.avatarUrl} index={index} />
                <span className="absolute right-2 bottom-2 w-9 h-9 rounded-full bg-[#63e1f6] text-[#042d49] flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all shadow-lg">
                  {ICON_PLAY}
                </span>
              </div>
              <p className="text-white font-semibold text-sm truncate">{channel.name}</p>
              <p className="text-[#63e1f6] text-xs truncate mt-0.5">{channel.category}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Top Podcast Episodes Shelf */}
      <MediaShelf
        eyebrow="Episodes For You"
        title="Top Podcasts & Shows"
        items={podcasts}
        isLoading={isLoading}
        onShowAll={() => onOpenTab('podcasts')}
        onPlay={playSong}
        badgeText="Podcast"
      />

      {/* Popular Audiobooks Shelf */}
      <MediaShelf
        eyebrow="Listen & Learn"
        title="Popular Audiobooks"
        items={audiobooks}
        isLoading={isLoading}
        onShowAll={() => onOpenTab('audiobooks')}
        onPlay={playSong}
        badgeText="Audiobook"
      />

      {/* Jump Back In (Recently Played) */}
      {recentlyPlayed.length > 0 && (
        <MediaShelf
          eyebrow="Jump Back In"
          title="Recently Played"
          items={recentlyPlayed}
          isLoading={false}
          onShowAll={() => onOpenTab('music')}
          onPlay={playSong}
        />
      )}
    </div>
  );
};

export default HomeAllView;
