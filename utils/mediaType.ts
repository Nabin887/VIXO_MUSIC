import { MediaType, Song } from '../types';

const parseDurationSeconds = (duration?: string): number => {
  if (!duration || duration === '—' || duration.toLowerCase() === 'live') return 0;
  const parts = duration.split(':').map(Number);
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
};

export const inferMediaType = (song: Song): MediaType => {
  if (song.mediaType === 'music' || song.mediaType === 'podcast' || song.mediaType === 'audiobook') {
    return song.mediaType;
  }

  const text = `${song.title} ${song.artist} ${song.album}`.toLowerCase();
  const seconds = parseDurationSeconds(song.duration);

  if (
    /\b(audiobook|audio\s*book|full\s+book|unabridged|chapter\s+\d+|book\s+\d+|summary\s+audiobook)\b/i.test(text)
  ) {
    return 'audiobook';
  }

  if (
    /\b(podcast|full\s+episode|episode\s*\d*|ep\.?\s*\d+|fo\d{2,}|trs|figuring\s+out|raj\s+shamani|huberman|diary\s+of\s+a\s+ceo|lex\s+fridman|beerbiceps|joe\s+rogan|rich\s+roll|nikhil\s+kamath|rotten\s+mango|waveform\s+podcast|interview)\b/i.test(text) ||
    seconds >= 25 * 60
  ) {
    return 'podcast';
  }

  return 'music';
};

export const makeEntityId = (prefix: string, ...parts: string[]): string => {
  const normalized = parts
    .map((part) => String(part || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''))
    .filter(Boolean)
    .join('--');
  return `${prefix}-${normalized || 'item'}`;
};
