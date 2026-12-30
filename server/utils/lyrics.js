const cleanLyricsTitle = (rawTitle = '') =>
  String(rawTitle)
    .replace(/\|.*$/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/\[.*?\]/g, '')
    .replace(/\b(official|music\s+video|full\s+video|full\s+song|lyric\s+video|lyrics|lyrical|video\s+song|audio|hd|4k)\b/gi, '')
    .replace(/\bwith\s+lyrics\b/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/^[-–—:]+|[-–—:]+$/g, '')
    .trim();

export async function fetchLyricsText(rawArtist, rawTitle) {
  const artist = String(rawArtist || '').trim();
  const title = cleanLyricsTitle(rawTitle);

  if (!artist || !title || title.length < 2) {
    return null;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(
      `https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`,
      { signal: controller.signal }
    );
    if (!response.ok) return null;
    const data = await response.json();
    const lyrics = typeof data?.lyrics === 'string' ? data.lyrics.trim() : '';
    return lyrics || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
