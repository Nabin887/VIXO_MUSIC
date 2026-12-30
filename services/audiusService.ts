import { Song } from '../types';

const AUDIUS_API_BASE = 'https://api.audius.co/v1';
const APP_NAME = 'vixo_music';

const formatSeconds = (totalSeconds: number): string => {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '—';
  const secs = Math.floor(totalSeconds);
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const rem = secs % 60;
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${rem.toString().padStart(2, '0')}`;
};

const mapAudiusTrackToSong = (track: any): Song | null => {
  const id = String(track?.id || '').trim();
  if (!id) return null;

  const title = String(track?.title || 'Untitled').trim();
  const artist = String(track?.user?.name || track?.user?.handle || 'Independent Artist').trim();
  const artwork =
    track?.artwork?.['480x480'] ||
    track?.artwork?.['1000x1000'] ||
    track?.artwork?.['150x150'] ||
    '/vixo-512.png';
  const streamUrl = `${AUDIUS_API_BASE}/tracks/${encodeURIComponent(id)}/stream?app_name=${APP_NAME}`;
  const isDownloadable = Boolean(track?.is_downloadable || track?.downloadable);
  const downloadUrl = isDownloadable
    ? `${AUDIUS_API_BASE}/tracks/${encodeURIComponent(id)}/stream?app_name=${APP_NAME}`
    : undefined;

  return {
    id: `audius-${id}`,
    videoId: '',
    title,
    artist,
    album: track?.mood || track?.genre || 'Background Audio',
    albumArtUrl: artwork,
    duration: formatSeconds(Number(track?.duration || 0)),
    previewUrl: null,
    audioUrl: streamUrl,
    downloadUrl,
    source: 'audius',
    mediaType: 'music',
  };
};

export const getAudiusTrending = async (limit = 12): Promise<Song[]> => {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(
      `${AUDIUS_API_BASE}/tracks/trending?app_name=${APP_NAME}&limit=25`,
      { signal: controller.signal }
    );
    if (!response.ok) return [];
    const json = await response.json();
    const list = Array.isArray(json?.data) ? json.data : [];
    const songsOnly = list.filter((track: any) => {
      const secs = Number(track?.duration || 0);
      return secs > 30 && secs <= 15 * 60;
    });
    const source = songsOnly.length >= 4 ? songsOnly : list;
    return source
      .map(mapAudiusTrackToSong)
      .filter((song): song is Song => song !== null)
      .slice(0, Math.min(Math.max(limit, 1), 25));
  } catch {
    return [];
  } finally {
    window.clearTimeout(timer);
  }
};

export const searchAudiusTracks = async (query: string, limit = 12): Promise<Song[]> => {
  const clean = query.trim();
  if (!clean) return [];
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(
      `${AUDIUS_API_BASE}/tracks/search?query=${encodeURIComponent(clean)}&app_name=${APP_NAME}&limit=${Math.min(Math.max(limit, 1), 25)}`,
      { signal: controller.signal }
    );
    if (!response.ok) return [];
    const json = await response.json();
    const list = Array.isArray(json?.data) ? json.data : [];
    return list.map(mapAudiusTrackToSong).filter((song): song is Song => song !== null);
  } catch {
    return [];
  } finally {
    window.clearTimeout(timer);
  }
};
