import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePlayer } from '../hooks/usePlayer';
import {
  ICON_PLAY,
  ICON_PAUSE,
  ICON_NEXT,
  ICON_PREV,
  ICON_SHUFFLE,
  ICON_REPEAT,
  ICON_REPEAT_ONE,
  ICON_CHEVRON_DOWN,
  ICON_QUEUE,
} from '../constants';

type SleepOption = '15m' | '30m' | '45m' | 'Off';

interface DownloadedTrack {
  id: string;
  title: string;
  artist: string;
  videoId: string;
  downloadedAt: string;
}

const DOWNLOADS_KEY = 'ruby_downloads';

const ICON_HEART = (filled: boolean) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill={filled ? '#22c55e' : 'none'} stroke={filled ? '#22c55e' : 'currentColor'} strokeWidth="2">
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </svg>
);

const ICON_DOWNLOAD = (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const Player: React.FC = () => {
  const {
    isPlaying,
    isBuffering,
    playbackError,
    currentSong,
    currentTime,
    duration,
    volume,
    setVolume,
    togglePlayPause,
    playNext,
    playPrev,
    seek,
    toggleQueue,
    isPlayerExpanded,
    togglePlayerExpansion,
    currentLyrics,
    isLyricsLoading,
    isShuffle,
    toggleShuffle,
    repeatMode,
    toggleRepeat,
    toggleFavorite,
    favorites,
    openAddToPlaylistModal,
  } = usePlayer();

  const [showLyrics, setShowLyrics] = useState(false);
  const [sleepTimer, setSleepTimer] = useState<SleepOption>('Off');
  const [showSaveSheet, setShowSaveSheet] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const activeLyricRef = useRef<HTMLParagraphElement>(null);

  const displayedLyrics = useMemo(() => {
    if (currentLyrics && currentLyrics.length > 0) return currentLyrics;
    return [
      { time: 0, text: 'No synced lyrics found for this track.' },
      { time: 2, text: 'Try another song or keep listening while VIXO searches.' },
    ];
  }, [currentLyrics]);

  const activeLyricIndex = displayedLyrics.findIndex((line, index) => {
    const nextLine = displayedLyrics[index + 1];
    return currentTime >= line.time && (!nextLine || currentTime < nextLine.time);
  });

  useEffect(() => {
    if (showLyrics && activeLyricRef.current) {
      activeLyricRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeLyricIndex, showLyrics]);

  if (!currentSong) return null;

  const isFavorite = favorites.some((song) => song.id === currentSong.id);
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const formatTime = (time: number) => {
    if (!Number.isFinite(time) || time <= 0) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const saveDownloadedTrack = () => {
    const current: DownloadedTrack = {
      id: currentSong.id,
      title: currentSong.title,
      artist: currentSong.artist,
      videoId: currentSong.videoId,
      downloadedAt: new Date().toISOString(),
    };

    let prev: DownloadedTrack[] = [];
    try {
      prev = JSON.parse(localStorage.getItem(DOWNLOADS_KEY) || '[]');
    } catch {
      prev = [];
    }
    const merged = [current, ...prev.filter((s) => s.id !== current.id)].slice(0, 100);
    localStorage.setItem(DOWNLOADS_KEY, JSON.stringify(merged));

    // Only trigger a file download when there is a real direct audio file URL.
    // Never generate a broken .m3u text file for streamed YouTube tracks.
    const realDownloadUrl = currentSong.downloadUrl || currentSong.previewUrl;
    if (realDownloadUrl && /^https?:\/\//i.test(realDownloadUrl)) {
      const link = document.createElement('a');
      link.href = realDownloadUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.download = `${currentSong.title.replace(/[\\/:*?"<>|]/g, '_')}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setSaveNotice('Starting MP3 download...');
      window.setTimeout(() => setSaveNotice(''), 2500);
      return;
    }

    setShowSaveSheet(true);
  };

  const handleCopyTrackLink = async () => {
    const youtubeUrl = `https://www.youtube.com/watch?v=${currentSong.videoId}`;
    try {
      await navigator.clipboard.writeText(youtubeUrl);
      setSaveNotice('Song link copied!');
    } catch {
      setSaveNotice(youtubeUrl);
    }
    window.setTimeout(() => setSaveNotice(''), 2800);
  };

  const handleShareTrack = async () => {
    const youtubeUrl = `https://www.youtube.com/watch?v=${currentSong.videoId}`;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: currentSong.title,
          text: `Listen to ${currentSong.title} by ${currentSong.artist} on VIXO MUSIC`,
          url: youtubeUrl,
        });
        return;
      } catch {
        // User dismissed share sheet
      }
    }
    await handleCopyTrackLink();
  };

  useEffect(() => {
    if (sleepTimer === 'Off') return;
    const minutes = sleepTimer === '15m' ? 15 : sleepTimer === '30m' ? 30 : 45;
    const timer = window.setTimeout(() => {
      if (isPlaying) togglePlayPause();
      setSleepTimer('Off');
    }, minutes * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, [sleepTimer]);

  if (isPlayerExpanded) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#030710] text-white flex flex-col px-5 py-5 md:px-8 md:py-7 overflow-y-auto">
        <div className="pointer-events-none fixed -top-20 -right-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="pointer-events-none fixed bottom-20 -left-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="relative z-10 w-full max-w-[440px] mx-auto flex items-center justify-between text-[#a9b6c7] mb-5">
          <button onClick={togglePlayerExpansion} className="p-2 -ml-2 hover:text-white rounded-full" aria-label="Minimize player">
            {ICON_CHEVRON_DOWN}
          </button>
          <p className="text-xs uppercase tracking-[0.22em] font-bold text-[#c4d3e3]">Now Playing</p>
          <button onClick={saveDownloadedTrack} className="p-2 -mr-2 hover:text-white rounded-full" title={currentSong.downloadUrl ? 'Download MP3' : 'Save / Share'}>
            {ICON_DOWNLOAD}
          </button>
        </div>

        <div className="relative z-10 w-full max-w-[440px] mx-auto pb-8">
          <div className="w-full rounded-2xl overflow-hidden bg-[#0b1929] border border-white/10 shadow-[0_18px_48px_rgba(0,0,0,0.42)]">
            <img
              src={currentSong.albumArtUrl}
              alt={currentSong.title}
              className={`w-full object-cover ${currentSong.audioUrl ? 'aspect-square max-h-[38vh]' : 'aspect-video max-h-[36vh]'}`}
            />
          </div>

          <div className="mt-5">
            <h2 className="text-[20px] md:text-[24px] font-bold tracking-tight leading-snug line-clamp-2">
              {currentSong.title}
            </h2>
            <p className="text-[#9ca7b8] text-sm md:text-[15px] font-medium mt-1 truncate">
              {currentSong.artist}
            </p>
            {playbackError && (
              <p className="mt-2.5 text-xs text-red-200 bg-red-500/15 border border-red-400/40 rounded-lg px-3 py-1.5">
                {playbackError}
              </p>
            )}
            {isBuffering && !playbackError && (
              <p className="mt-2.5 text-xs text-[#63e1f6]">Buffering track...</p>
            )}
          </div>

          <div className="mt-5">
            <div className="relative h-6 flex items-center">
              <div className="w-full h-[5px] bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-[width] duration-200"
                  style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
                />
              </div>
              <input
                type="range"
                min="0"
                max={duration || 0}
                step="0.5"
                value={Math.min(currentTime, duration || 0)}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Seek position"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
            <div className="flex justify-between text-[#8f98a8] text-[11px] font-semibold tabular-nums mt-0.5">
              <span>{formatTime(currentTime)}</span>
              <span>{duration > 0 ? formatTime(duration) : (currentSong.duration || '0:00')}</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-[#adb8c9]">
            <button onClick={toggleShuffle} className={`p-2 rounded-full transition-all ${isShuffle ? 'text-[#28e978] scale-105' : 'opacity-75 hover:opacity-100'}`} aria-label="Shuffle">{ICON_SHUFFLE}</button>
            <button onClick={playPrev} className="p-2 rounded-full hover:text-white active:scale-95 transition" aria-label="Previous">{React.cloneElement(ICON_PREV as React.ReactElement, { width: 26, height: 26 })}</button>
            <button onClick={togglePlayPause} className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.3)] hover:scale-105 active:scale-95 transition" aria-label={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying
                ? React.cloneElement(ICON_PAUSE as React.ReactElement, { width: 26, height: 26, fill: 'black' })
                : React.cloneElement(ICON_PLAY as React.ReactElement, { width: 26, height: 26, fill: 'black' })}
            </button>
            <button onClick={playNext} className="p-2 rounded-full hover:text-white active:scale-95 transition" aria-label="Next">{React.cloneElement(ICON_NEXT as React.ReactElement, { width: 26, height: 26 })}</button>
            <button onClick={toggleRepeat} className={`p-2 rounded-full transition-all ${repeatMode !== 'off' ? 'text-[#28e978] scale-105' : 'opacity-75 hover:opacity-100'}`} aria-label="Repeat">
              {repeatMode === 'one' ? ICON_REPEAT_ONE : ICON_REPEAT}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={() => openAddToPlaylistModal(currentSong)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border bg-[#28e978]/15 border-[#28e978]/50 text-[#72ffae]"
            >
              + Add to Playlist
            </button>
            <button
              onClick={saveDownloadedTrack}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold border bg-white/10 border-white/10"
            >
              {currentSong.downloadUrl || currentSong.previewUrl ? 'Download MP3' : 'Save / Share'}
            </button>
            <button
              onClick={() => setShowLyrics((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${showLyrics ? 'bg-[#1f2937] border-[#4b5563] text-white' : 'bg-white/10 border-white/10'}`}
            >
              {showLyrics ? 'Hide Lyrics' : 'Show Lyrics'}
            </button>
            {(['15m', '30m', '45m', 'Off'] as SleepOption[]).map((option) => (
              <button
                key={option}
                onClick={() => setSleepTimer(option)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border ${sleepTimer === option ? 'bg-[#28e978]/20 border-[#28e978]/60 text-[#7dffb3]' : 'bg-white/10 border-white/10 text-[#c2ccd8]'}`}
              >
                {option}
              </button>
            ))}
          </div>

          {showLyrics && (
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4 max-h-[320px] overflow-y-auto no-scrollbar backdrop-blur-md">
              {isLyricsLoading ? <p className="text-[#a3b1c2] text-sm">Loading lyrics...</p> : null}
              <div className="space-y-3 mt-2">
                {displayedLyrics.map((line, idx) => (
                  <p
                    key={`${line.time}-${idx}`}
                    ref={idx === activeLyricIndex ? activeLyricRef : null}
                    className={`text-xl md:text-2xl transition-all duration-300 ${idx === activeLyricIndex ? 'text-white font-semibold scale-[1.01] translate-x-1' : 'text-[#7d8899]'}`}
                  >
                    {line.text}
                  </p>
                ))}
              </div>
            </div>
          )}
          {currentSong.audioUrl ? (
            <p className="mt-4 text-[11px] text-[#7dffb3] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#28e978] inline-block" />
              True Background Audio active — keeps playing when minimized or screen-locked
            </p>
          ) : (
            <p className="mt-4 text-[11px] text-[#8eb3d2] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#63e1f6] inline-block" />
              Video stream — use &ldquo;Background Audio Mix&rdquo; or &ldquo;Play Device MP3&rdquo; for screen-off playback on phones
            </p>
          )}
        </div>

        {showSaveSheet && (
          <div
            className="fixed inset-0 z-[130] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            onClick={() => setShowSaveSheet(false)}
          >
            <div
              className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#0a1b2e] border border-[#244466] p-5 text-white space-y-3 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold">Save &amp; Share Track</h3>
                  <p className="text-xs text-[#8ea7c0] mt-0.5 line-clamp-1">{currentSong.title}</p>
                </div>
                <button
                  onClick={() => setShowSaveSheet(false)}
                  className="text-xl leading-none text-[#8ea7c0] hover:text-white"
                  aria-label="Close"
                >
                  &times;
                </button>
              </div>
              <p className="text-xs text-[#a7bed6] leading-relaxed bg-[#0f243b] rounded-xl p-3 border border-white/5">
                Direct MP3 file download isn&apos;t available for streamed YouTube tracks (that&apos;s why old link files wouldn&apos;t play). Saved to your <strong>Profile &rarr; Saved Tracks</strong> instead!
              </p>
              <div className="grid grid-cols-1 gap-2">
                <button
                  onClick={() => {
                    setShowSaveSheet(false);
                    openAddToPlaylistModal(currentSong);
                  }}
                  className="w-full rounded-xl bg-[#28e978] text-[#02190c] font-bold py-2.5 text-sm"
                >
                  + Add to Library Playlist
                </button>
                <button
                  onClick={handleShareTrack}
                  className="w-full rounded-xl bg-[#16324f] hover:bg-[#1f4469] text-white font-semibold py-2.5 text-sm"
                >
                  Share / Copy Song Link
                </button>
                <a
                  href={`https://www.youtube.com/watch?v=${currentSong.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold py-2.5 text-sm"
                >
                  Open on YouTube
                </a>
              </div>
              {saveNotice && (
                <p className="text-center text-xs text-[#28e978] font-medium">{saveNotice}</p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed bottom-[64px] md:bottom-0 left-0 right-0 h-[70px] md:h-[78px] glass md:border-t border-white/10 px-3 md:px-5 flex items-center justify-between gap-2.5 z-[60]">
      <div className="flex items-center gap-2.5 md:gap-3 flex-1 min-w-0 cursor-pointer" onClick={togglePlayerExpansion}>
        <img src={currentSong.albumArtUrl} alt={currentSong.title} className="w-11 h-11 md:w-12 md:h-12 rounded-lg object-cover shrink-0 bg-[#0b1929]" />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] md:text-[13.5px] font-semibold tracking-tight leading-snug truncate">{currentSong.title}</p>
          <p className="text-[11.5px] text-[#96a9be] leading-tight truncate">{currentSong.artist}</p>
          {!isLyricsLoading && displayedLyrics[activeLyricIndex]?.text ? (
            <p className="hidden sm:block text-[10px] text-[#7edff2] truncate mt-0.5">{displayedLyrics[activeLyricIndex].text}</p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-1.5 md:gap-2.5 shrink-0">
        <div className="hidden lg:flex items-center gap-2 mr-1">
          <span className="text-[11px] text-[#8ea7c0]" aria-hidden="true">🔊</span>
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
            className="w-20 accent-[#28e978] cursor-pointer"
          />
        </div>
        <button onClick={(e) => { e.stopPropagation(); toggleFavorite(currentSong); }} className={`${isFavorite ? 'text-[#28e978]' : 'text-white/55'} hover:text-white p-1.5`} aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}>
          {ICON_HEART(isFavorite)}
        </button>
        <button onClick={(e) => { e.stopPropagation(); openAddToPlaylistModal(currentSong); }} className="hidden sm:flex text-white/60 hover:text-[#63e1f6] p-1.5" title="Add to playlist">
          <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
        <button onClick={(e) => { e.stopPropagation(); togglePlayPause(); }} className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-white text-black flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition">
          {isPlaying
            ? React.cloneElement(ICON_PAUSE as React.ReactElement, { width: 16, height: 16, fill: 'black' })
            : React.cloneElement(ICON_PLAY as React.ReactElement, { width: 16, height: 16, fill: 'black' })}
        </button>
        <button onClick={toggleQueue} className="text-white/55 hover:text-white p-1.5">{ICON_QUEUE}</button>
      </div>
    </div>
  );
};

export default Player;
