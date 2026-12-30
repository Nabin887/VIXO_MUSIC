import { GoogleGenAI, Type } from "@google/genai";
import { Song, LyricLine } from "../types";
import { inferMediaType } from "../utils/mediaType";
import { getApiUrl } from "../utils/apiUrl";

const envApiKey =
  (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_GEMINI_API_KEY) ||
  (typeof process !== "undefined" && (process as any).env?.API_KEY) ||
  "";

const ai = envApiKey ? new GoogleGenAI({ apiKey: envApiKey }) : null;
const lyricsCache = new Map<string, LyricLine[]>();

export const generatePlaylist = async (prompt: string, allSongs: Song[]): Promise<Song[]> => {
  if (!ai) {
    return [...allSongs].sort(() => 0.5 - Math.random()).slice(0, 5);
  }

  const allSongTitles = allSongs.map((song) => song.title).join(", ");

  const generationPrompt = `
    You are an expert music playlist curator.
    Based on the user's request, create a playlist from the available songs.
    Only return a list of song titles that exactly match the titles from the provided list. Do not invent new songs.
    
    Available songs: ${allSongTitles}
    
    User request: "${prompt}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: generationPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            playlist: {
              type: Type.ARRAY,
              description: "A list of song titles for the playlist.",
              items: {
                type: Type.STRING,
              },
            },
          },
          required: ["playlist"],
        },
      },
    });

    const jsonText = response.text?.trim() || '{"playlist": []}';
    const generated = JSON.parse(jsonText);
    const playlistTitles: string[] = generated.playlist || [];

    return playlistTitles
      .map((title) => allSongs.find((song) => song.title === title))
      .filter((song): song is Song => song !== undefined);
  } catch (error) {
    console.warn("Playlist AI unavailable; returning shuffled selection.", error);
    return [...allSongs].sort(() => 0.5 - Math.random()).slice(0, 5);
  }
};

// Helper to parse LRC format (e.g., "[00:12] I'll be gone")
const parseLrcLyrics = (lrcString: string): LyricLine[] => {
  const lines = lrcString.split('\n');
  const result: LyricLine[] = [];
  const timeRegex = /\[(\d{2}):(\d{2})(?:\.(\d{2,3}))?\]/;

  lines.forEach((line) => {
    const match = timeRegex.exec(line);
    if (match) {
      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      const totalSeconds = minutes * 60 + seconds;
      const text = line.replace(timeRegex, '').trim();
      if (text) {
        result.push({ time: totalSeconds, text });
      }
    }
  });

  return result;
};

const parseDurationToSeconds = (duration: string): number | null => {
  if (!duration || /live/i.test(duration)) return null;
  const parts = duration.split(":").map((p) => Number(p));
  if (parts.some((v) => Number.isNaN(v))) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
};

const normalizeTimedLyrics = (lines: LyricLine[], songDurationSeconds: number | null): LyricLine[] => {
  const cleaned = lines
    .filter((line) => line && typeof line.text === "string" && line.text.trim().length > 0)
    .map((line, index) => ({
      time: Number.isFinite(line.time) ? Math.max(0, line.time) : index * 4,
      text: line.text.trim(),
    }))
    .sort((a, b) => a.time - b.time);

  if (cleaned.length === 0) return [];

  for (let i = 1; i < cleaned.length; i++) {
    if (cleaned[i].time <= cleaned[i - 1].time) {
      cleaned[i].time = cleaned[i - 1].time + 2.5;
    }
  }

  if (!songDurationSeconds || cleaned.length < 2) return cleaned;

  const first = cleaned[0].time;
  const last = cleaned[cleaned.length - 1].time;
  const targetEnd = Math.max(20, songDurationSeconds - 6);
  const span = Math.max(1, last - first);
  const shouldScale = last < targetEnd * 0.6 || last > targetEnd * 1.4;

  if (shouldScale) {
    const ratio = targetEnd / span;
    return cleaned.map((line) => ({
      ...line,
      time: Math.max(0, (line.time - first) * ratio),
    }));
  }

  return cleaned;
};

const unsyncedToTimedLyrics = (lyricsText: string, songDurationSeconds: number | null): LyricLine[] => {
  const lines = lyricsText
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) return [];
  const step = songDurationSeconds
    ? Math.max(2.2, Math.min(8, (songDurationSeconds * 0.9) / lines.length))
    : 4;

  return lines.map((text, index) => ({
    time: Number((index * step).toFixed(2)),
    text,
  }));
};

export const getLyrics = async (song: Song): Promise<LyricLine[]> => {
  const cacheKey = song.id || `${song.artist}:${song.title}`;
  const cached = lyricsCache.get(cacheKey);
  if (cached) return cached;

  const songDurationSeconds = parseDurationToSeconds(song.duration);

  // 1. Static lyrics attached to built-in/mock tracks
  if (song.lyrics) {
    const parsed = normalizeTimedLyrics(parseLrcLyrics(song.lyrics), songDurationSeconds);
    if (parsed.length > 0) {
      lyricsCache.set(cacheKey, parsed);
      return parsed;
    }
  }

  // 2. Skip lyrics lookups for podcasts and audiobooks (prevents needless 404/503 calls)
  const mediaType = inferMediaType(song);
  if (mediaType === 'podcast' || mediaType === 'audiobook') {
    const label = mediaType === 'podcast' ? 'Podcast episode' : 'Audiobook';
    const infoLines: LyricLine[] = [
      { time: 0, text: song.title },
      { time: 4, text: `${label} · ${song.artist}` },
    ];
    lyricsCache.set(cacheKey, infoLines);
    return infoLines;
  }

  // 3. Look up real lyrics via the local /api/lyrics proxy so missing tracks
  //    return 200 { lyrics: null } instead of noisy browser 404 console errors.
  try {
    const response = await fetch(
      getApiUrl(`/api/lyrics?artist=${encodeURIComponent(song.artist)}&title=${encodeURIComponent(song.title)}`)
    );
    if (response.ok) {
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (typeof data?.lyrics === 'string' && data.lyrics.trim()) {
          const timed = normalizeTimedLyrics(
            unsyncedToTimedLyrics(data.lyrics, songDurationSeconds),
            songDurationSeconds
          );
          if (timed.length > 0) {
            lyricsCache.set(cacheKey, timed);
            return timed;
          }
        }
      }
    }
  } catch {
    // Silent fallback when lyrics service is unreachable
  }

  // 4. Clean fallback without hammering Gemini preview models that return 503
  const fallbackLines: LyricLine[] = [
    { time: 0, text: song.title },
    { time: 3, text: `by ${song.artist}` },
    { time: 8, text: "Synced lyrics aren't available for this track." },
  ];
  lyricsCache.set(cacheKey, fallbackLines);
  return fallbackLines;
};
