# Code Citations

## License: unknown

[Source citation](https://github.com/ZeroHenriot/progetto-u3-w1/blob/14d2817ab2994d3b8a5fe6abe21aad90b9bf16e9/src/components/TopItem.jsx)

```text
I found the issue! There aren't enough songs in the library. The mock library only has 3 songs. When you click "Gym" or "Home", there's nothing for Gemini to suggest. 

I need to add more songs to the mock library. Here's what to add to [services/youtubeService.ts](services/youtubeService.ts) in the `MOCK_LIBRARY` array. Replace the array with this expanded version:

```typescript
const MOCK_LIBRARY: Song[] = [
  {
    id: 'jfKfPfyJRdk',
    videoId: 'jfKfPfyJRdk',
    title: 'lofi hip hop radio - beats to relax/study to',
    artist: 'Lofi Girl',
    album: 'Lofi Girl',
    albumArtUrl: 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg',
    duration: 'Live',
    previewUrl: null,
    lyrics: `[00:00] [Instrumental Lofi Beats]`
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
    lyrics: `[00:00] [Intro]`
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
    lyrics: `[00:00] [Intro]`
  },
  {
    id: 'dQw4w9WgXcQ',
    videoId: 'dQw4w9WgXcQ',
    title: 'Alan Walker - Faded',
    artist: 'Alan Walker',
    album: 'Faded',
    albumArtUrl: 'https://i.ytimg.com/vi/60ItHLz5WEA/hqdefault.jpg',
    duration: '3:33',
    previewUrl: null,
    lyrics: `[00:00] Where are you now`
  },
  {
    id: 'kJQP7kiw9Fk',
    videoId: 'kJQP7kiw9Fk',
    title: 'LVNDMARK - Dreams',
    artist: 'LVNDMARK',
    album: 'Dreams',
    albumArtUrl: 'https://i.ytimg.com/vi/kJQP7kiw9Fk/hqdefault.jpg',
    duration: '4:14',
    previewUrl: null,
    lyrics: `[00:00] In my dreams`
  },
  {
    id: 'qPLL0ZOZvL0',
    videoId: 'qPLL0ZOZvL0',
    title: 'Syn Cole - Feel Good',
    artist: 'Syn Cole',
    album: 'Feel Good',
    albumArtUrl: 'https://i.ytimg.com/vi/qPLL0ZOZvL0/hqdefault.jpg',
    duration: '3:32',
    previewUrl: null,
    lyrics: `[00:00] Let me feel good`
  },
  {
    id: 'bM7SZ5SBvFU',
    videoId: 'bM7SZ5SBvFU',
    title: 'InfinitY - Escape',
    artist: 'InfinitY',
    album: 'Escape',
    albumArtUrl: 'https://i.ytimg.com/vi/bM7SZ5SBvFU/hqdefault.jpg',
    duration: '3:22',
    previewUrl: null,
    lyrics: `[00:00] I need to escape`
  },
  {
    id: 'cguoHcAssss',
    videoId: 'cguoHcAssss',
    title: 'Tokyo Machine - PLAY',
    artist: 'Tokyo Machine',
    album: 'PLAY',
    albumArtUrl: 'https://i.ytimg.com/vi/cguoHcAssss/hqdefault.jpg',
    duration: '3:35',
    previewUrl: null,
    lyrics: `[00:00] Let's play`
  },
  {
    id: 'xLtG_1Uj4LE',
    videoId: 'xLtG_1Uj4LE',
    title: 'Elektronomia - Energy',
    artist: 'Elektronomia',
    album: 'Energy',
    albumArtUrl: 'https://i.ytimg.com/vi/xLtG_1Uj4LE/hqdefault.jpg',
    duration: '3:44',
    previewUrl: null,
    lyrics: `[00:00] High energy`
  },
  {
    id: 'Xdoi5kXQj70',
    videoId: 'Xdoi5kXQj70',
    title: 'Roa - Deep Focus',
    artist: 'Roa',
    album: 'Deep Focus',
    albumArtUrl: 'https://i.ytimg.com/vi/Xdoi5kXQj70/hqdefault.jpg',
    duration: '3:28',
    previewUrl: null,
    lyrics: `[00:00] Focus on the task`
  },
  {
    id: 'mqPy87twKLA',
    videoId: 'mqPy87twKLA',
    title: 'The Chainsmokers - Closer',
    artist: 'The Chainsmokers',
    album: 'Closer',
    albumArtUrl: 'https://i.ytimg.com/vi/mqPy87twKLA/hqdefault.jpg',
    duration: '4:04',
    previewUrl: null,
    lyrics: `[00:00] Drag you down`
  },
  {
    id: 'GuJQSAiODqQ',
    videoId: 'GuJQSAiODqQ',
    title: 'Calvin Harris - How Deep Is Your Love',
    artist: 'Calvin Harris',
    album: 'How Deep Is Your Love',
    albumArtUrl: 'https://i.ytimg.com/vi/GuJQSAiODqQ/hqdefault.jpg',
    duration: '3:49',
    previewUrl: null,
    lyrics: `[00:00] I really want you`
  },
  {
    id: 'ZXKhVUxqDJ8',
    videoId: 'ZXKhVUxqDJ8',
    title: 'David Guetta - Titanium (feat. Sia)',
    artist: 'David Guetta',
    album: 'Titanium',
    albumArtUrl: 'https://i.ytimg.com/vi/ZXKhVUxqDJ8/hqdefault.jpg',
    duration: '4:08',
    previewUrl: null,
    lyrics: `[00:00] I'm bulletproof`
  },
  {
    id: '5NV6Rdv1a3I',
    videoId: '5NV6Rdv1a3I',
    title: 'Daft Punk - Get Lucky (feat. Pharrell Williams)',
    artist: 'Daft Punk',
    album: 'Get Lucky',
    albumArtUrl: 'https://i.ytimg.com/vi/5NV6Rdv1a3I/hqdefault.jpg',
    duration: '4:09',
    previewUrl: null,
    lyrics: `[00:00] We come alive`
  },
  {
    id: 'Xn676-fLq7I',
    videoId: 'Xn676-fLq7I',
    title: 'Avicii - Wake Me Up',
    artist: 'Avicii',
    album: 'Wake Me Up',
    albumArtUrl: 'https://i.ytimg.com/vi/Xn676-fLq7I/hqdefault.jpg',
    duration: '4:09',
    previewUrl: null,
    lyrics: `[00:00] Wake me up`
  },
  {
    id: 'e-IWRmpefzE',
    videoId: 'e-IWRmpefzE',
    title: 'Major Lazer & DJ Snake - Lean On (feat. MØ)',
    artist: 'Major Lazer',
    album: 'Lean On',
    albumArtUrl: 'https://i.ytimg.com/vi/e-IWRmpefzE/hqdefault.jpg',
    duration: '4:12',
    previewUrl: null,
    lyrics: `[00:00] Come to me`
  }
];

```

Now also update [components/PlaylistGenerator.tsx](components/PlaylistGenerator.tsx) to load the library first:

```typescript
import React, { useState, useEffect } from 'react';
import { generatePlaylist } from '../services/geminiService';
import { usePlayer } from '../hooks/usePlayer';
import { getLibrarySongs } from '../services/youtubeService';
import { ACTIVITY_MODES } from '../constants';

const PlaylistGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<string>('home');
  const { loadPlaylist, playlist: allSongs } = usePlayer();

  // Load library songs on component mount
  useEffect(() => {
    const loadInitialSongs = async () => {
      try {
        const librarySongs = await getLibrarySongs();
        if (librarySongs.length > 0 && allSongs.length === 0) {
          loadPlaylist(librarySongs, false);
        }
      } catch (err) {
        console.error('Failed to load library songs:', err);
      }
    };
    loadInitialSongs();
  }, []);

  const handleGenerate = async (text?: string) => {
    const textToUse = text || prompt;
    if (!textToUse) return;
    setIsLoading(true);
    try {
      const newPlaylist = await generatePlaylist(textToUse, allSongs);
      if (newPlaylist.length > 0) {
        loadPlaylist(newPlaylist, true);
      } else {
        console.warn('No songs found for the given prompt');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActivityClick = (mode: typeof ACTIVITY_MODES[0]) => {
    setActiveMode(mode.id);
    setPrompt(mode.prompt);
    handleGenerate(mode.prompt);
  };

  return (
    <div className="relative overflow-hidden p-8 rounded-[40px] glass group">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#1DB954]/20 rounded-full blur-[60px] transition-transform duration-1000 group-hover:scale-150"></div>
      
      <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-tr from-[#1DB954] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a

```

## License: unknown (citation 2)

[Source citation](https://github.com/ZeroHenriot/progetto-u3-w1/blob/14d2817ab2994d3b8a5fe6abe21aad90b9bf16e9/src/components/TopItem.jsx)

```text
I found the issue! There aren't enough songs in the library. The mock library only has 3 songs. When you click "Gym" or "Home", there's nothing for Gemini to suggest. 

I need to add more songs to the mock library. Here's what to add to [services/youtubeService.ts](services/youtubeService.ts) in the `MOCK_LIBRARY` array. Replace the array with this expanded version:

```typescript
const MOCK_LIBRARY: Song[] = [
  {
    id: 'jfKfPfyJRdk',
    videoId: 'jfKfPfyJRdk',
    title: 'lofi hip hop radio - beats to relax/study to',
    artist: 'Lofi Girl',
    album: 'Lofi Girl',
    albumArtUrl: 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg',
    duration: 'Live',
    previewUrl: null,
    lyrics: `[00:00] [Instrumental Lofi Beats]`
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
    lyrics: `[00:00] [Intro]`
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
    lyrics: `[00:00] [Intro]`
  },
  {
    id: 'dQw4w9WgXcQ',
    videoId: 'dQw4w9WgXcQ',
    title: 'Alan Walker - Faded',
    artist: 'Alan Walker',
    album: 'Faded',
    albumArtUrl: 'https://i.ytimg.com/vi/60ItHLz5WEA/hqdefault.jpg',
    duration: '3:33',
    previewUrl: null,
    lyrics: `[00:00] Where are you now`
  },
  {
    id: 'kJQP7kiw9Fk',
    videoId: 'kJQP7kiw9Fk',
    title: 'LVNDMARK - Dreams',
    artist: 'LVNDMARK',
    album: 'Dreams',
    albumArtUrl: 'https://i.ytimg.com/vi/kJQP7kiw9Fk/hqdefault.jpg',
    duration: '4:14',
    previewUrl: null,
    lyrics: `[00:00] In my dreams`
  },
  {
    id: 'qPLL0ZOZvL0',
    videoId: 'qPLL0ZOZvL0',
    title: 'Syn Cole - Feel Good',
    artist: 'Syn Cole',
    album: 'Feel Good',
    albumArtUrl: 'https://i.ytimg.com/vi/qPLL0ZOZvL0/hqdefault.jpg',
    duration: '3:32',
    previewUrl: null,
    lyrics: `[00:00] Let me feel good`
  },
  {
    id: 'bM7SZ5SBvFU',
    videoId: 'bM7SZ5SBvFU',
    title: 'InfinitY - Escape',
    artist: 'InfinitY',
    album: 'Escape',
    albumArtUrl: 'https://i.ytimg.com/vi/bM7SZ5SBvFU/hqdefault.jpg',
    duration: '3:22',
    previewUrl: null,
    lyrics: `[00:00] I need to escape`
  },
  {
    id: 'cguoHcAssss',
    videoId: 'cguoHcAssss',
    title: 'Tokyo Machine - PLAY',
    artist: 'Tokyo Machine',
    album: 'PLAY',
    albumArtUrl: 'https://i.ytimg.com/vi/cguoHcAssss/hqdefault.jpg',
    duration: '3:35',
    previewUrl: null,
    lyrics: `[00:00] Let's play`
  },
  {
    id: 'xLtG_1Uj4LE',
    videoId: 'xLtG_1Uj4LE',
    title: 'Elektronomia - Energy',
    artist: 'Elektronomia',
    album: 'Energy',
    albumArtUrl: 'https://i.ytimg.com/vi/xLtG_1Uj4LE/hqdefault.jpg',
    duration: '3:44',
    previewUrl: null,
    lyrics: `[00:00] High energy`
  },
  {
    id: 'Xdoi5kXQj70',
    videoId: 'Xdoi5kXQj70',
    title: 'Roa - Deep Focus',
    artist: 'Roa',
    album: 'Deep Focus',
    albumArtUrl: 'https://i.ytimg.com/vi/Xdoi5kXQj70/hqdefault.jpg',
    duration: '3:28',
    previewUrl: null,
    lyrics: `[00:00] Focus on the task`
  },
  {
    id: 'mqPy87twKLA',
    videoId: 'mqPy87twKLA',
    title: 'The Chainsmokers - Closer',
    artist: 'The Chainsmokers',
    album: 'Closer',
    albumArtUrl: 'https://i.ytimg.com/vi/mqPy87twKLA/hqdefault.jpg',
    duration: '4:04',
    previewUrl: null,
    lyrics: `[00:00] Drag you down`
  },
  {
    id: 'GuJQSAiODqQ',
    videoId: 'GuJQSAiODqQ',
    title: 'Calvin Harris - How Deep Is Your Love',
    artist: 'Calvin Harris',
    album: 'How Deep Is Your Love',
    albumArtUrl: 'https://i.ytimg.com/vi/GuJQSAiODqQ/hqdefault.jpg',
    duration: '3:49',
    previewUrl: null,
    lyrics: `[00:00] I really want you`
  },
  {
    id: 'ZXKhVUxqDJ8',
    videoId: 'ZXKhVUxqDJ8',
    title: 'David Guetta - Titanium (feat. Sia)',
    artist: 'David Guetta',
    album: 'Titanium',
    albumArtUrl: 'https://i.ytimg.com/vi/ZXKhVUxqDJ8/hqdefault.jpg',
    duration: '4:08',
    previewUrl: null,
    lyrics: `[00:00] I'm bulletproof`
  },
  {
    id: '5NV6Rdv1a3I',
    videoId: '5NV6Rdv1a3I',
    title: 'Daft Punk - Get Lucky (feat. Pharrell Williams)',
    artist: 'Daft Punk',
    album: 'Get Lucky',
    albumArtUrl: 'https://i.ytimg.com/vi/5NV6Rdv1a3I/hqdefault.jpg',
    duration: '4:09',
    previewUrl: null,
    lyrics: `[00:00] We come alive`
  },
  {
    id: 'Xn676-fLq7I',
    videoId: 'Xn676-fLq7I',
    title: 'Avicii - Wake Me Up',
    artist: 'Avicii',
    album: 'Wake Me Up',
    albumArtUrl: 'https://i.ytimg.com/vi/Xn676-fLq7I/hqdefault.jpg',
    duration: '4:09',
    previewUrl: null,
    lyrics: `[00:00] Wake me up`
  },
  {
    id: 'e-IWRmpefzE',
    videoId: 'e-IWRmpefzE',
    title: 'Major Lazer & DJ Snake - Lean On (feat. MØ)',
    artist: 'Major Lazer',
    album: 'Lean On',
    albumArtUrl: 'https://i.ytimg.com/vi/e-IWRmpefzE/hqdefault.jpg',
    duration: '4:12',
    previewUrl: null,
    lyrics: `[00:00] Come to me`
  }
];
```

Now also update [components/PlaylistGenerator.tsx](components/PlaylistGenerator.tsx) to load the library first:

```typescript
import React, { useState, useEffect } from 'react';
import { generatePlaylist } from '../services/geminiService';
import { usePlayer } from '../hooks/usePlayer';
import { getLibrarySongs } from '../services/youtubeService';
import { ACTIVITY_MODES } from '../constants';

const PlaylistGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<string>('home');
  const { loadPlaylist, playlist: allSongs } = usePlayer();

  // Load library songs on component mount
  useEffect(() => {
    const loadInitialSongs = async () => {
      try {
        const librarySongs = await getLibrarySongs();
        if (librarySongs.length > 0 && allSongs.length === 0) {
          loadPlaylist(librarySongs, false);
        }
      } catch (err) {
        console.error('Failed to load library songs:', err);
      }
    };
    loadInitialSongs();
  }, []);

  const handleGenerate = async (text?: string) => {
    const textToUse = text || prompt;
    if (!textToUse) return;
    setIsLoading(true);
    try {
      const newPlaylist = await generatePlaylist(textToUse, allSongs);
      if (newPlaylist.length > 0) {
        loadPlaylist(newPlaylist, true);
      } else {
        console.warn('No songs found for the given prompt');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActivityClick = (mode: typeof ACTIVITY_MODES[0]) => {
    setActiveMode(mode.id);
    setPrompt(mode.prompt);
    handleGenerate(mode.prompt);
  };

  return (
    <div className="relative overflow-hidden p-8 rounded-[40px] glass group">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#1DB954]/20 rounded-full blur-[60px] transition-transform duration-1000 group-hover:scale-150"></div>
      
      <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-tr from-[#1DB954] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a

```

## License: unknown (citation 3)

[Source citation](https://github.com/ZeroHenriot/progetto-u3-w1/blob/14d2817ab2994d3b8a5fe6abe21aad90b9bf16e9/src/components/TopItem.jsx)

```text
I found the issue! There aren't enough songs in the library. The mock library only has 3 songs. When you click "Gym" or "Home", there's nothing for Gemini to suggest. 

I need to add more songs to the mock library. Here's what to add to [services/youtubeService.ts](services/youtubeService.ts) in the `MOCK_LIBRARY` array. Replace the array with this expanded version:

```typescript
const MOCK_LIBRARY: Song[] = [
  {
    id: 'jfKfPfyJRdk',
    videoId: 'jfKfPfyJRdk',
    title: 'lofi hip hop radio - beats to relax/study to',
    artist: 'Lofi Girl',
    album: 'Lofi Girl',
    albumArtUrl: 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg',
    duration: 'Live',
    previewUrl: null,
    lyrics: `[00:00] [Instrumental Lofi Beats]`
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
    lyrics: `[00:00] [Intro]`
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
    lyrics: `[00:00] [Intro]`
  },
  {
    id: 'dQw4w9WgXcQ',
    videoId: 'dQw4w9WgXcQ',
    title: 'Alan Walker - Faded',
    artist: 'Alan Walker',
    album: 'Faded',
    albumArtUrl: 'https://i.ytimg.com/vi/60ItHLz5WEA/hqdefault.jpg',
    duration: '3:33',
    previewUrl: null,
    lyrics: `[00:00] Where are you now`
  },
  {
    id: 'kJQP7kiw9Fk',
    videoId: 'kJQP7kiw9Fk',
    title: 'LVNDMARK - Dreams',
    artist: 'LVNDMARK',
    album: 'Dreams',
    albumArtUrl: 'https://i.ytimg.com/vi/kJQP7kiw9Fk/hqdefault.jpg',
    duration: '4:14',
    previewUrl: null,
    lyrics: `[00:00] In my dreams`
  },
  {
    id: 'qPLL0ZOZvL0',
    videoId: 'qPLL0ZOZvL0',
    title: 'Syn Cole - Feel Good',
    artist: 'Syn Cole',
    album: 'Feel Good',
    albumArtUrl: 'https://i.ytimg.com/vi/qPLL0ZOZvL0/hqdefault.jpg',
    duration: '3:32',
    previewUrl: null,
    lyrics: `[00:00] Let me feel good`
  },
  {
    id: 'bM7SZ5SBvFU',
    videoId: 'bM7SZ5SBvFU',
    title: 'InfinitY - Escape',
    artist: 'InfinitY',
    album: 'Escape',
    albumArtUrl: 'https://i.ytimg.com/vi/bM7SZ5SBvFU/hqdefault.jpg',
    duration: '3:22',
    previewUrl: null,
    lyrics: `[00:00] I need to escape`
  },
  {
    id: 'cguoHcAssss',
    videoId: 'cguoHcAssss',
    title: 'Tokyo Machine - PLAY',
    artist: 'Tokyo Machine',
    album: 'PLAY',
    albumArtUrl: 'https://i.ytimg.com/vi/cguoHcAssss/hqdefault.jpg',
    duration: '3:35',
    previewUrl: null,
    lyrics: `[00:00] Let's play`
  },
  {
    id: 'xLtG_1Uj4LE',
    videoId: 'xLtG_1Uj4LE',
    title: 'Elektronomia - Energy',
    artist: 'Elektronomia',
    album: 'Energy',
    albumArtUrl: 'https://i.ytimg.com/vi/xLtG_1Uj4LE/hqdefault.jpg',
    duration: '3:44',
    previewUrl: null,
    lyrics: `[00:00] High energy`
  },
  {
    id: 'Xdoi5kXQj70',
    videoId: 'Xdoi5kXQj70',
    title: 'Roa - Deep Focus',
    artist: 'Roa',
    album: 'Deep Focus',
    albumArtUrl: 'https://i.ytimg.com/vi/Xdoi5kXQj70/hqdefault.jpg',
    duration: '3:28',
    previewUrl: null,
    lyrics: `[00:00] Focus on the task`
  },
  {
    id: 'mqPy87twKLA',
    videoId: 'mqPy87twKLA',
    title: 'The Chainsmokers - Closer',
    artist: 'The Chainsmokers',
    album: 'Closer',
    albumArtUrl: 'https://i.ytimg.com/vi/mqPy87twKLA/hqdefault.jpg',
    duration: '4:04',
    previewUrl: null,
    lyrics: `[00:00] Drag you down`
  },
  {
    id: 'GuJQSAiODqQ',
    videoId: 'GuJQSAiODqQ',
    title: 'Calvin Harris - How Deep Is Your Love',
    artist: 'Calvin Harris',
    album: 'How Deep Is Your Love',
    albumArtUrl: 'https://i.ytimg.com/vi/GuJQSAiODqQ/hqdefault.jpg',
    duration: '3:49',
    previewUrl: null,
    lyrics: `[00:00] I really want you`
  },
  {
    id: 'ZXKhVUxqDJ8',
    videoId: 'ZXKhVUxqDJ8',
    title: 'David Guetta - Titanium (feat. Sia)',
    artist: 'David Guetta',
    album: 'Titanium',
    albumArtUrl: 'https://i.ytimg.com/vi/ZXKhVUxqDJ8/hqdefault.jpg',
    duration: '4:08',
    previewUrl: null,
    lyrics: `[00:00] I'm bulletproof`
  },
  {
    id: '5NV6Rdv1a3I',
    videoId: '5NV6Rdv1a3I',
    title: 'Daft Punk - Get Lucky (feat. Pharrell Williams)',
    artist: 'Daft Punk',
    album: 'Get Lucky',
    albumArtUrl: 'https://i.ytimg.com/vi/5NV6Rdv1a3I/hqdefault.jpg',
    duration: '4:09',
    previewUrl: null,
    lyrics: `[00:00] We come alive`
  },
  {
    id: 'Xn676-fLq7I',
    videoId: 'Xn676-fLq7I',
    title: 'Avicii - Wake Me Up',
    artist: 'Avicii',
    album: 'Wake Me Up',
    albumArtUrl: 'https://i.ytimg.com/vi/Xn676-fLq7I/hqdefault.jpg',
    duration: '4:09',
    previewUrl: null,
    lyrics: `[00:00] Wake me up`
  },
  {
    id: 'e-IWRmpefzE',
    videoId: 'e-IWRmpefzE',
    title: 'Major Lazer & DJ Snake - Lean On (feat. MØ)',
    artist: 'Major Lazer',
    album: 'Lean On',
    albumArtUrl: 'https://i.ytimg.com/vi/e-IWRmpefzE/hqdefault.jpg',
    duration: '4:12',
    previewUrl: null,
    lyrics: `[00:00] Come to me`
  }
];

```

Now also update [components/PlaylistGenerator.tsx](components/PlaylistGenerator.tsx) to load the library first:

```typescript
import React, { useState, useEffect } from 'react';
import { generatePlaylist } from '../services/geminiService';
import { usePlayer } from '../hooks/usePlayer';
import { getLibrarySongs } from '../services/youtubeService';
import { ACTIVITY_MODES } from '../constants';

const PlaylistGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeMode, setActiveMode] = useState<string>('home');
  const { loadPlaylist, playlist: allSongs } = usePlayer();

  // Load library songs on component mount
  useEffect(() => {
    const loadInitialSongs = async () => {
      try {
        const librarySongs = await getLibrarySongs();
        if (librarySongs.length > 0 && allSongs.length === 0) {
          loadPlaylist(librarySongs, false);
        }
      } catch (err) {
        console.error('Failed to load library songs:', err);
      }
    };
    loadInitialSongs();
  }, []);

  const handleGenerate = async (text?: string) => {
    const textToUse = text || prompt;
    if (!textToUse) return;
    setIsLoading(true);
    try {
      const newPlaylist = await generatePlaylist(textToUse, allSongs);
      if (newPlaylist.length > 0) {
        loadPlaylist(newPlaylist, true);
      } else {
        console.warn('No songs found for the given prompt');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActivityClick = (mode: typeof ACTIVITY_MODES[0]) => {
    setActiveMode(mode.id);
    setPrompt(mode.prompt);
    handleGenerate(mode.prompt);
  };

  return (
    <div className="relative overflow-hidden p-8 rounded-[40px] glass group">
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#1DB954]/20 rounded-full blur-[60px] transition-transform duration-1000 group-hover:scale-150"></div>
      
      <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-tr from-[#1DB954] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a
```
