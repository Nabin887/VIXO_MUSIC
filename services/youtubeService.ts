
import { PodcastChannel, Song } from '../types';
import { getApiUrl } from '../utils/apiUrl';

// Keep the key out of source control. Search still works through the local
// catalog/browser fallback when a YouTube key is not configured or is over quota.
const API_KEY = (import.meta as any).env?.VITE_YOUTUBE_API_KEY || '';

const YOUTUBE_API_BASE_URL = 'https://www.googleapis.com/youtube/v3';

// Fallback data
const MOCK_LIBRARY: Song[] = [
  {
    id: 'rFZHOHl-L8A',
    videoId: 'rFZHOHl-L8A',
    title: 'lofi hip hop radio - beats to relax/study to',
    artist: 'Lofi Girl',
    album: 'Lofi Girl',
    albumArtUrl: 'https://i.ytimg.com/vi/rFZHOHl-L8A/hqdefault.jpg',
    duration: 'Live',
    previewUrl: null,
    lyrics: `[00:00] [Instrumental Lofi Beats]
[00:10] (Soft rain sounds in background)
[00:20] Relax, study, and chill...
[00:30] [Instrumental continues]
[00:45] (Page turning sound)
[01:00] Focus on your work...
[01:30] [Calm piano melody]
[02:00] Just vibe...`
  },
  {
     id: 'K4DyBUG242c',
     videoId: 'K4DyBUG242c',
     title: 'Cartoon - On & On (feat. Daniel Levi) [NCS Release]',
     artist: 'NoCopyrightSounds',
     album: 'NCS',
     albumArtUrl: 'https://i.ytimg.com/vi/K4DyBUG242c/hqdefault.jpg',
     duration: '3:28',
     previewUrl: null,
     lyrics: `[00:00] [Intro]
[00:10] Don't wait for me
[00:12] I'll be gone
[00:15] In a black Mercedes
[00:18] On & on
[00:20] Don't wait for me
[00:22] I'll be gone
[00:25] In a black Mercedes
[00:27] On & on
[00:30] And on & on
[00:32] On & on
[00:35] And on & on
[00:37] On & on
[00:40] (Beat Drop)
[01:00] I can't be
[01:02] What you want
[01:05] So let's keep it simple
[01:07] And move along
[01:10] I can't be
[01:12] What you want
[01:15] So let's keep it simple
[01:17] And move along`
  },
  {
    id: 'yJg-Y5byMMw',
    videoId: 'yJg-Y5byMMw',
    title: 'Warriyo - Mortals (feat. Laura Brehm) [NCS Release]',
    artist: 'NoCopyrightSounds',
    album: 'NCS',
    albumArtUrl: 'https://i.ytimg.com/vi/yJg-Y5byMMw/hqdefault.jpg',
    duration: '3:50',
    previewUrl: null,
    lyrics: `[00:00] [Intro]
[00:10] Stranded in the open
[00:13] Dried out tears of sorrow
[00:15] Lacking all emotion
[00:18] Staring down the barrel
[00:20] Waiting for the final
[00:23] Curtain call...
[00:25] (Bang)
[00:40] Stranded in the open
[00:43] Dried out tears of sorrow
[00:45] Lacking all emotion
[00:48] Staring down the barrel
[00:50] Waiting for the final
[00:53] Curtain call...
[01:00] [Instrumental Drop]
[01:30] Mortals...`
  }
];

// A small playable fallback catalog. This prevents search from looking broken
// when the YouTube Data API is unavailable (for example, quota or CORS errors).
// These are regular videos, not Shorts, so they can also be played by the
// existing YouTube player.
const SEARCH_FALLBACK_LIBRARY: Song[] = [
  { id: 'gdZLi9oWNZg', videoId: 'gdZLi9oWNZg', title: 'Dynamite', artist: 'BTS', album: 'BE', albumArtUrl: 'https://i.ytimg.com/vi/gdZLi9oWNZg/hqdefault.jpg', duration: '3:20', previewUrl: null },
  { id: 'WMweEpGlu_U', videoId: 'WMweEpGlu_U', title: 'Butter', artist: 'BTS', album: 'Butter', albumArtUrl: 'https://i.ytimg.com/vi/WMweEpGlu_U/hqdefault.jpg', duration: '3:03', previewUrl: null },
  { id: 'XsX3ATc3FbA', videoId: 'XsX3ATc3FbA', title: 'Boy With Luv (feat. Halsey)', artist: 'BTS', album: 'Map of the Soul: Persona', albumArtUrl: 'https://i.ytimg.com/vi/XsX3ATc3FbA/hqdefault.jpg', duration: '3:50', previewUrl: null },
  { id: 'MBdVXkSdhwU', videoId: 'MBdVXkSdhwU', title: 'DNA', artist: 'BTS', album: 'Love Yourself: Her', albumArtUrl: 'https://i.ytimg.com/vi/MBdVXkSdhwU/hqdefault.jpg', duration: '3:44', previewUrl: null },
  { id: '7C2z4GqqS5E', videoId: '7C2z4GqqS5E', title: 'FAKE LOVE', artist: 'BTS', album: 'Love Yourself: Tear', albumArtUrl: 'https://i.ytimg.com/vi/7C2z4GqqS5E/hqdefault.jpg', duration: '4:02', previewUrl: null },
  { id: 'kTlv5_Bs8aw', videoId: 'kTlv5_Bs8aw', title: 'MIC Drop (Steve Aoki Remix)', artist: 'BTS', album: 'Love Yourself: Her', albumArtUrl: 'https://i.ytimg.com/vi/kTlv5_Bs8aw/hqdefault.jpg', duration: '4:34', previewUrl: null },
  { id: 'CuklIb9d3fI', videoId: 'CuklIb9d3fI', title: 'Permission to Dance', artist: 'BTS', album: 'Butter', albumArtUrl: 'https://i.ytimg.com/vi/CuklIb9d3fI/hqdefault.jpg', duration: '3:07', previewUrl: null },
  { id: 'xEeFrLSkMm8', videoId: 'xEeFrLSkMm8', title: 'Spring Day', artist: 'BTS', album: 'You Never Walk Alone', albumArtUrl: 'https://i.ytimg.com/vi/xEeFrLSkMm8/hqdefault.jpg', duration: '4:35', previewUrl: null },
];

const parseDuration = (isoDuration: string): string => {
  const regex = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/;
  const matches = isoDuration.match(regex);
  if (!matches) return '0:00';
  const hours = parseInt(matches[1] || '0', 10);
  const minutes = parseInt(matches[2] || '0', 10);
  const seconds = parseInt(matches[3] || '0', 10);
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  const displayMinutes = Math.floor(totalSeconds / 60);
  const displaySeconds = totalSeconds % 60;
  return `${displayMinutes}:${displaySeconds.toString().padStart(2, '0')}`;
};

const cleanTitle = (title: string): string => {
  return title
    .replace(/\(Official Music Video\)/gi, '')
    .replace(/\(Official Video\)/gi, '')
    .replace(/\[Official Music Video\]/gi, '')
    .replace(/\[Official Video\]/gi, '')
    .replace(/\(Lyric Video\)/gi, '')
    .replace(/\[Lyric Video\]/gi, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();
};

const isShortFormVideo = (title: string, duration?: string): boolean => {
  const normalizedTitle = title.toLowerCase();
  if (/(#shorts?|\bshorts?\b|\breels?\b|\btiktok\b|\bstatus\b)/i.test(normalizedTitle)) {
    return true;
  }

  // Normal songs are generally longer than a Short. Keep the threshold
  // conservative so short intro clips are also removed from music results.
  if (duration) {
    const match = duration.match(/^(?:(\d+):)?(\d+):(\d+)$/);
    if (match) {
      const seconds = (Number(match[1] || 0) * 3600) + (Number(match[2]) * 60) + Number(match[3]);
      return seconds <= 60;
    }
  }

  return false;
};

const mapYoutubeItemToSong = (searchItem: any, videoDetailsMap: any): Song | null => {
    const videoId = searchItem.id.videoId;
    const details = videoDetailsMap[videoId];
    if (!videoId || !searchItem.snippet) return null;

    return {
        id: videoId,
        videoId: videoId,
        title: cleanTitle(searchItem.snippet.title),
        artist: searchItem.snippet.channelTitle,
        album: searchItem.snippet.channelTitle,
        albumArtUrl: details?.snippet?.thumbnails?.high?.url
          || details?.snippet?.thumbnails?.default?.url
          || searchItem.snippet.thumbnails?.high?.url
          || searchItem.snippet.thumbnails?.default?.url
          || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        duration: details?.contentDetails?.duration ? parseDuration(details.contentDetails.duration) : '—',
        previewUrl: null,
    };
};

// Server-side fallback for cases where the Data API key is unavailable,
// expired, restricted, or over quota. YouTube rejects browser CORS preflights.
const searchYoutubeFallback = async (query: string, maxResults: number): Promise<Song[]> => {
  const response = await fetch(getApiUrl(`/api/search?q=${encodeURIComponent(query)}&limit=${maxResults}`));
  /*
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      context: { client: { clientName: 'WEB', clientVersion: '2.20240726.00.00', hl: 'en', gl: 'US' } },
      query,
    }),
  }); */
  if (!response.ok) throw new Error('YouTube fallback search failed');

  return await response.json() as Song[];
  /* const data = await response.json();
  const videos: any[] = [];
  const collectVideos = (value: any) => {
    if (!value || videos.length >= maxResults) return;
    if (Array.isArray(value)) {
      value.forEach(collectVideos);
      return;
    }
    if (typeof value !== 'object') return;
    if (value.videoRenderer?.videoId) videos.push(value.videoRenderer);
    Object.values(value).forEach(collectVideos);
  };
  collectVideos(data);

  return videos.filter((video: any) => {
    const title = video.title?.runs?.map((run: any) => run.text).join('') || '';
    return !isShortFormVideo(title, video.lengthText?.simpleText);
  }).map((video: any): Song => {
    const videoId = video.videoId;
    const title = video.title?.runs?.map((run: any) => run.text).join('') || 'Untitled';
    const artist = video.ownerText?.runs?.map((run: any) => run.text).join('') || 'YouTube';
    const thumbnails = video.thumbnail?.thumbnails || [];
    return {
      id: videoId,
      videoId,
      title,
      artist,
      album: artist,
      albumArtUrl: thumbnails[thumbnails.length - 1]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      duration: video.lengthText?.simpleText || '—',
      previewUrl: null,
    };
  }); */
};

export const searchSongs = async (query: string, maxResults = 15): Promise<Song[]> => {
  const safeQuery = query.trim();
  if (!safeQuery) return [];

  // The API key is optional. Try YouTube's public search endpoint first so
  // searches still return real tracks in local/development builds where a
  // VITE_YOUTUBE_API_KEY has not been configured. The local catalog remains a
  // last-resort fallback for offline or blocked requests.
  if (!API_KEY) {
    try {
      const fallbackResults = await searchYoutubeFallback(safeQuery, maxResults);
      return fallbackResults.length > 0
        ? fallbackResults
        : searchMockLibrary(safeQuery).slice(0, maxResults);
    } catch (error) {
      console.warn('YouTube search is unavailable without an API key; using local results.', error);
      return searchMockLibrary(safeQuery).slice(0, maxResults);
    }
  }

  try {
    const searchResponse = await fetch(
      `${YOUTUBE_API_BASE_URL}/search?part=snippet&q=${encodeURIComponent(safeQuery)}&type=video&maxResults=${maxResults}&key=${API_KEY}&videoEmbeddable=true&videoSyndicated=true`
    );
    
    if (!searchResponse.ok) {
        console.warn("YouTube Search API failed, using browser fallback.");
        return await searchYoutubeFallback(query, maxResults);
    }
    
    const searchData = await searchResponse.json();
    if (!searchData.items || searchData.items.length === 0) {
      return await searchYoutubeFallback(query, maxResults);
    }

    const videoIds = searchData.items.map((item: any) => item.id.videoId).join(',');

    const detailsResponse = await fetch(
      `${YOUTUBE_API_BASE_URL}/videos?part=contentDetails,snippet&id=${videoIds}&key=${API_KEY}`
    );
    
    const videoDetailsMap: { [key: string]: any } = {};
    if (detailsResponse.ok) {
      const detailsData = await detailsResponse.json();
      (detailsData.items || []).forEach((item: any) => {
          videoDetailsMap[item.id] = item;
      });
    }

    return searchData.items
        .filter((item: any) => {
          const videoId = item.id?.videoId;
          const duration = videoDetailsMap[videoId]?.contentDetails?.duration;
          const parsedDuration = duration ? parseDuration(duration) : undefined;
          return !isShortFormVideo(item.snippet?.title || '', parsedDuration);
        })
        .map((item: any) => mapYoutubeItemToSong(item, videoDetailsMap))
        .filter((song: Song | null): song is Song => song !== null);

  } catch (error) {
    console.error("YouTube API Error:", error);
    try {
      return await searchYoutubeFallback(query, maxResults);
    } catch {
      return searchMockLibrary(query);
    }
  }
};

const searchMockLibrary = (query: string): Song[] => {
    const lowerQuery = query.trim().toLowerCase();
    if (!lowerQuery) return [];
    const fallbackLibrary = [...SEARCH_FALLBACK_LIBRARY, ...MOCK_LIBRARY];
    const matchingSongs = fallbackLibrary.filter(song =>
        song.title.toLowerCase().includes(lowerQuery) || 
        song.artist.toLowerCase().includes(lowerQuery) ||
        song.album.toLowerCase().includes(lowerQuery)
    );

    // Never leave the search screen empty when the remote service is offline
    // or has no exact match. These playable tracks keep the player usable.
    return matchingSongs.length > 0 ? matchingSongs : fallbackLibrary;
};

let librarySongsCache: Song[] | null = null;

export const getLibrarySongs = async (): Promise<Song[]> => {
  if (librarySongsCache) return librarySongsCache;
  
  try {
      // Use NCS and safe queries to ensure initial load works without restriction errors
      const songs = await searchSongs("NCS music no copyright", 20);
      
      // If no API key or empty results, return mock
      if (!API_KEY || songs.length === 0) throw new Error("Fallback");

      // Merge mock songs (with lyrics) into the result so they are always available
      const mockIds = new Set(MOCK_LIBRARY.map(s => s.id));
      const filteredFetched = songs.filter(s => !mockIds.has(s.id));
      
      const combined = [...MOCK_LIBRARY, ...filteredFetched];
      
      librarySongsCache = combined;
      return combined;
  } catch (error) {
      console.warn("Library fetch failed or using fallback.");
      librarySongsCache = MOCK_LIBRARY;
      return MOCK_LIBRARY;
  }
};

export const searchYoutube = searchSongs;

// Activity mixes use the same search pipeline, but always return something
// useful when the YouTube API is unavailable or has no matching results.
const ACTIVITY_QUERIES: Record<string, string> = {
  home: 'feel good music mix',
  gym: 'workout music mix high energy',
  driving: 'driving music mix',
  traveling: 'travel music mix',
};

export const getActivityMix = async (activity: string, maxResults = 12): Promise<Song[]> => {
  const query = ACTIVITY_QUERIES[activity] || ACTIVITY_QUERIES.home;

  try {
    const songs = await searchSongs(query, maxResults);
    return songs.length > 0 ? songs : MOCK_LIBRARY;
  } catch (error) {
    console.warn(`Activity mix fetch failed for ${activity}; using local songs.`, error);
    return MOCK_LIBRARY;
  }
};

export const PODCAST_CATEGORIES = [
  { id: 'all', label: 'All', query: 'top podcasts full episode' },
  { id: 'trending', label: 'Trending', query: 'trending podcast full episode 2026' },
  { id: 'business', label: 'Business', query: 'best business entrepreneurship podcast full episode' },
  { id: 'tech', label: 'Tech', query: 'best technology AI podcast full episode' },
  { id: 'health', label: 'Health', query: 'health science neuroscience podcast full episode' },
  { id: 'comedy', label: 'Comedy', query: 'top comedy podcast full episode' },
  { id: 'hindi', label: 'Hindi', query: 'best hindi podcast full episode' },
  { id: 'truecrime', label: 'True Crime', query: 'true crime podcast full episode' },
] as const;

export const TOP_PODCAST_CHANNELS: PodcastChannel[] = [
  {
    id: 'raj-shamani',
    name: 'Raj Shamani',
    category: 'Hindi',
    description: 'Figuring Out · Business, mindset & global voices',
    searchQuery: 'Raj Shamani podcast full episode',
  },
  {
    id: 'huberman-lab',
    name: 'Huberman Lab',
    category: 'Health',
    description: 'Science-based tools for everyday life',
    searchQuery: 'Huberman Lab full episode podcast',
  },
  {
    id: 'diary-of-a-ceo',
    name: 'The Diary Of A CEO',
    category: 'Business',
    description: 'Candid conversations with world leaders',
    searchQuery: 'The Diary Of A CEO full episode',
  },
  {
    id: 'lex-fridman',
    name: 'Lex Fridman',
    category: 'Tech',
    description: 'AI, science, history & technology',
    searchQuery: 'Lex Fridman podcast full episode',
  },
  {
    id: 'beerbiceps',
    name: 'BeerBiceps',
    category: 'Hindi',
    description: 'The Ranveer Show · Culture, spirituality & business',
    searchQuery: 'BeerBiceps TRS podcast full episode',
  },
  {
    id: 'joe-rogan',
    name: 'PowerfulJRE',
    category: 'Comedy',
    description: 'The Joe Rogan Experience full conversations',
    searchQuery: 'Joe Rogan Experience full episode',
  },
  {
    id: 'rich-roll',
    name: 'Rich Roll',
    category: 'Health',
    description: 'Wellness, endurance & deep-dive interviews',
    searchQuery: 'Rich Roll podcast full episode',
  },
  {
    id: 'nikhil-kamath',
    name: 'Nikhil Kamath',
    category: 'Business',
    description: 'WTF is · Founders, investing & macro trends',
    searchQuery: 'Nikhil Kamath WTF podcast full episode',
  },
  {
    id: 'waveform',
    name: 'Waveform Podcast',
    category: 'Tech',
    description: 'Tech news & gadget deep dives with MKBHD',
    searchQuery: 'Waveform MKBHD podcast full episode',
  },
  {
    id: 'rotten-mango',
    name: 'Rotten Mango',
    category: 'True Crime',
    description: 'Deep-dive true crime storytelling',
    searchQuery: 'Rotten Mango podcast full episode',
  },
];

const FALLBACK_PODCASTS: Song[] = [
  {
    id: 'SwQhKFMxmDY',
    videoId: 'SwQhKFMxmDY',
    title: 'Change Your Brain: Neuroscientist Dr. Andrew Huberman | Rich Roll Podcast',
    artist: 'Rich Roll',
    album: 'Rich Roll Podcast',
    albumArtUrl: 'https://i.ytimg.com/vi/SwQhKFMxmDY/hqdefault.jpg',
    duration: '2:12:42',
    previewUrl: null,
  },
  {
    id: 'Y566_T-YlNQ',
    videoId: 'Y566_T-YlNQ',
    title: 'Andrew Huberman: Become Mentally Dangerous With These Daily Habits | Raj Shamani',
    artist: 'Raj Shamani',
    album: 'Figuring Out',
    albumArtUrl: 'https://i.ytimg.com/vi/Y566_T-YlNQ/hqdefault.jpg',
    duration: '2:46:56',
    previewUrl: null,
  },
  {
    id: 'RR2bORcvzKs',
    videoId: 'RR2bORcvzKs',
    title: 'How To Make The Next 10 Years The Best Years Of Your Life | Mel Robbins | Raj Shamani',
    artist: 'Raj Shamani',
    album: 'Figuring Out',
    albumArtUrl: 'https://i.ytimg.com/vi/RR2bORcvzKs/hqdefault.jpg',
    duration: '1:43:11',
    previewUrl: null,
  },
  {
    id: 'fHBR1j1kJ1I',
    videoId: 'fHBR1j1kJ1I',
    title: "Billionaire's Brain vs Your Brain: Morning Routine, Focus & Addiction | Raj Shamani",
    artist: 'Raj Shamani',
    album: 'Figuring Out',
    albumArtUrl: 'https://i.ytimg.com/vi/fHBR1j1kJ1I/hqdefault.jpg',
    duration: '1:45:10',
    previewUrl: null,
  },
  {
    id: 'JiDSy4t1Nz8',
    videoId: 'JiDSy4t1Nz8',
    title: "KARMA's GAME PLAN: Why Do We Go Through Tough Times | TRS",
    artist: 'BeerBiceps',
    album: 'The Ranveer Show',
    albumArtUrl: 'https://i.ytimg.com/vi/JiDSy4t1Nz8/hqdefault.jpg',
    duration: '43:56',
    previewUrl: null,
  },
];

const isFallbackMusicResult = (songs: Song[]) => {
  if (songs.length === 0) return true;
  const fallbackIds = new Set([...SEARCH_FALLBACK_LIBRARY, ...MOCK_LIBRARY].map((s) => s.id));
  return songs.every((song) => fallbackIds.has(song.id));
};

export const getTopPodcasts = async (
  category = 'all',
  maxResults = 18,
  customQuery?: string
): Promise<Song[]> => {
  const matchedCategory = PODCAST_CATEGORIES.find((item) => item.id === category);
  const query = customQuery?.trim()
    ? `${customQuery.trim()} podcast`
    : matchedCategory?.query || PODCAST_CATEGORIES[0].query;

  try {
    const results = await searchSongs(query, maxResults);
    const list = !isFallbackMusicResult(results) ? results : FALLBACK_PODCASTS;
    return list.map((item) => ({ ...item, mediaType: 'podcast' as const }));
  } catch (error) {
    console.warn('Podcast fetch failed; using fallback podcasts.', error);
    return FALLBACK_PODCASTS.map((item) => ({ ...item, mediaType: 'podcast' as const }));
  }
};

export const getPodcastChannelEpisodes = async (
  channel: PodcastChannel,
  maxResults = 16
): Promise<Song[]> => {
  try {
    const results = await searchSongs(channel.searchQuery, maxResults);
    if (!isFallbackMusicResult(results)) {
      return results.map((item) => ({ ...item, mediaType: 'podcast' as const }));
    }
    const channelKey = channel.name.toLowerCase();
    const matched = FALLBACK_PODCASTS.filter(
      (ep) =>
        ep.artist.toLowerCase().includes(channelKey) ||
        ep.title.toLowerCase().includes(channelKey)
    );
    return (matched.length > 0 ? matched : FALLBACK_PODCASTS).map((item) => ({
      ...item,
      mediaType: 'podcast' as const,
    }));
  } catch (error) {
    console.warn(`Failed to load episodes for ${channel.name}; using fallback.`, error);
    return FALLBACK_PODCASTS.map((item) => ({ ...item, mediaType: 'podcast' as const }));
  }
};

const parseDurationToSeconds = (duration?: string): number => {
  if (!duration || duration === '—') return 0;
  const parts = duration.split(':').map(Number);
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
};

export const getLatestMusic = async (maxResults = 16): Promise<Song[]> => {
  const localMusic = [...SEARCH_FALLBACK_LIBRARY, ...MOCK_LIBRARY];
  try {
    const results = await searchSongs('trending official music video 2026', Math.min(maxResults + 8, 25));
    const singles = results.filter((song) => {
      const secs = parseDurationToSeconds(song.duration);
      const isCompilation = /(jukebox|top hits|playlist|nonstop|non-stop|hour mix)/i.test(song.title);
      return !isCompilation && (secs === 0 || secs <= 12 * 60);
    });
    const list = singles.length > 0 ? singles.slice(0, maxResults) : results.length > 0 ? results.slice(0, maxResults) : localMusic.slice(0, maxResults);
    return list.map((item) => ({ ...item, mediaType: 'music' as const }));
  } catch (error) {
    console.warn('Latest music fetch failed; using local tracks.', error);
    return localMusic.slice(0, maxResults).map((item) => ({ ...item, mediaType: 'music' as const }));
  }
};

export const AUDIOBOOK_CATEGORIES = [
  { id: 'all', label: 'All', query: 'full audiobook english bestseller' },
  { id: 'selfhelp', label: 'Self-Help', query: 'self help psychology full audiobook english' },
  { id: 'business', label: 'Business', query: 'business finance wealth full audiobook english' },
  { id: 'fiction', label: 'Fiction', query: 'classic fiction novel full audiobook english' },
  { id: 'thriller', label: 'Thriller', query: 'mystery thriller suspense full audiobook' },
  { id: 'biography', label: 'Biography', query: 'biography history full audiobook english' },
  { id: 'science', label: 'Science', query: 'science philosophy full audiobook english' },
] as const;

const FALLBACK_AUDIOBOOKS: Song[] = [
  {
    id: 'X3ZmjjWKs5U',
    videoId: 'X3ZmjjWKs5U',
    title: 'Think and Grow Rich - Napoleon Hill (Full Audiobook)',
    artist: 'AygenArt Academy',
    album: 'Self-Help',
    albumArtUrl: 'https://i.ytimg.com/vi/X3ZmjjWKs5U/hqdefault.jpg',
    duration: '10:47:16',
    previewUrl: null,
  },
  {
    id: '2MaOjCAnPn4',
    videoId: '2MaOjCAnPn4',
    title: 'The Art of a Quiet Mind with Positive Psychology (Audiobook)',
    artist: 'BetterSelf Audiobooks',
    album: 'Self-Help',
    albumArtUrl: 'https://i.ytimg.com/vi/2MaOjCAnPn4/hqdefault.jpg',
    duration: '2:12:15',
    previewUrl: null,
  },
  {
    id: '2mG2JnpV_Lk',
    videoId: '2mG2JnpV_Lk',
    title: "My Husband's Secret by Karen Clarke (Full Audiobook)",
    artist: 'Michele Audiobook',
    album: 'Thriller',
    albumArtUrl: 'https://i.ytimg.com/vi/2mG2JnpV_Lk/hqdefault.jpg',
    duration: '9:49:32',
    previewUrl: null,
  },
  {
    id: 'CU-R-vk3sWA',
    videoId: 'CU-R-vk3sWA',
    title: 'The Island Inn: Amberjack Shores Book 1 (Full Audiobook)',
    artist: 'Laura Abbott',
    album: 'Fiction',
    albumArtUrl: 'https://i.ytimg.com/vi/CU-R-vk3sWA/hqdefault.jpg',
    duration: '7:22:07',
    previewUrl: null,
  },
  {
    id: '7CMt0utCFro',
    videoId: '7CMt0utCFro',
    title: 'Island Secrets: Amberjack Shores Book 2 (Full Audiobook)',
    artist: 'Laura Abbott',
    album: 'Fiction',
    albumArtUrl: 'https://i.ytimg.com/vi/7CMt0utCFro/hqdefault.jpg',
    duration: '8:02:43',
    previewUrl: null,
  },
];

export const getPopularAudiobooks = async (
  category = 'all',
  maxResults = 16,
  customQuery?: string
): Promise<Song[]> => {
  const matched = AUDIOBOOK_CATEGORIES.find((item) => item.id === category);
  const query = customQuery?.trim()
    ? `${customQuery.trim()} full audiobook`
    : matched?.query || AUDIOBOOK_CATEGORIES[0].query;

  try {
    const results = await searchSongs(query, maxResults);
    const list = !isFallbackMusicResult(results) ? results : FALLBACK_AUDIOBOOKS;
    return list.map((item) => ({ ...item, mediaType: 'audiobook' as const }));
  } catch (error) {
    console.warn('Audiobook fetch failed; using fallback audiobooks.', error);
    return FALLBACK_AUDIOBOOKS.map((item) => ({ ...item, mediaType: 'audiobook' as const }));
  }
};
