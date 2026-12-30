const YOUTUBE_SEARCH_URL = 'https://www.youtube.com/youtubei/v1/search?prettyPrint=false';

const isShortFormVideo = (title, duration) => {
  if (/(#shorts?|\bshorts?\b|\breels?\b|\btiktok\b|\bstatus\b|\breaction\b)/i.test(title || '')) return true;
  if (!duration || duration === '—') return false;
  const parts = String(duration).split(':').map(Number);
  if (parts.some((n) => !Number.isFinite(n))) return false;
  const seconds = parts.length === 2
    ? parts[0] * 60 + parts[1]
    : parts.length === 3
      ? parts[0] * 3600 + parts[1] * 60 + parts[2]
      : 0;
  return seconds > 0 && seconds <= 60;
};

export async function searchYouTubeVideos(rawQuery, rawLimit = 15) {
  const query = String(rawQuery || '').trim().slice(0, 120);
  const maxResults = Math.min(Math.max(Number(rawLimit) || 15, 1), 25);

  if (!query) return [];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  let data;
  try {
    const response = await fetch(YOUTUBE_SEARCH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        context: {
          client: {
            clientName: 'WEB',
            clientVersion: '2.20240726.00.00',
            hl: 'en',
            gl: 'US',
          },
        },
        query,
      }),
    });

    if (!response.ok) {
      throw new Error(`YouTube search failed with ${response.status}`);
    }

    data = await response.json();
  } finally {
    clearTimeout(timer);
  }

  const videos = [];
  const seenIds = new Set();

  const collectVideos = (value) => {
    if (!value || videos.length >= maxResults * 2) return;
    if (Array.isArray(value)) {
      for (const item of value) collectVideos(item);
      return;
    }
    if (typeof value !== 'object') return;
    const renderer = value.videoRenderer;
    if (renderer?.videoId && !seenIds.has(renderer.videoId)) {
      seenIds.add(renderer.videoId);
      videos.push(renderer);
    }
    for (const child of Object.values(value)) collectVideos(child);
  };

  collectVideos(data);

  return videos
    .map((video) => {
      const title = video.title?.runs?.map((run) => run.text).join('') || 'Untitled';
      const artist = video.ownerText?.runs?.map((run) => run.text).join('') || 'YouTube';
      const thumbnails = video.thumbnail?.thumbnails || [];
      const rawAvatar =
        video.channelThumbnailSupportedRenderers?.channelThumbnailWithLinkRenderer?.thumbnail?.thumbnails?.[0]?.url ||
        '';
      const normalizedAvatar = rawAvatar
        ? (rawAvatar.startsWith('//') ? `https:${rawAvatar}` : rawAvatar).replace(/=s\d+-/, '=s176-')
        : undefined;
      return {
        id: video.videoId,
        videoId: video.videoId,
        title,
        artist,
        album: artist,
        albumArtUrl:
          thumbnails[thumbnails.length - 1]?.url ||
          `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`,
        ...(normalizedAvatar ? { channelAvatarUrl: normalizedAvatar } : {}),
        duration: video.lengthText?.simpleText || '—',
        previewUrl: null,
      };
    })
    .filter((song) => !isShortFormVideo(song.title, song.duration))
    .slice(0, maxResults);
}
