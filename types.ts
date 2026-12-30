
export type MediaType = 'music' | 'podcast' | 'audiobook';

export interface Song {
  id: string;
  videoId: string;
  title: string;
  artist: string;
  album: string;
  albumArtUrl: string;
  channelAvatarUrl?: string;
  duration: string; 
  previewUrl: string | null;
  audioUrl?: string;
  downloadUrl?: string;
  source?: 'youtube' | 'audius' | 'local';
  lyrics?: string;
  mediaType?: MediaType;
}

export interface UserPlaylist {
  id: string;
  name: string;
  description?: string;
  author?: string;
  coverUrl?: string;
  songs: Song[];
  createdAt: string;
}

export interface SavedAlbum {
  id: string;
  name: string;
  artist: string;
  coverUrl: string;
  songs: Song[];
  savedAt: string;
}

export interface SavedArtist {
  id: string;
  name: string;
  avatarUrl?: string;
  songs: Song[];
  savedAt: string;
}

export interface PodcastChannel {
  id: string;
  name: string;
  category: string;
  description: string;
  avatarUrl?: string;
  searchQuery: string;
}

export type Theme = 'light' | 'dark';

export interface LyricLine {
    time: number; // Time in seconds
    text: string;
}

export type VibeMode = 'Chill' | 'Energetic' | 'Focus' | 'Party' | 'Melancholy' | 'Late Night' | 'Sunday Morning';
