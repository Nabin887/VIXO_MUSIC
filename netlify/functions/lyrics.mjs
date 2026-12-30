import { fetchLyricsText } from '../../server/utils/lyrics.js';

export async function handler(event) {
  const artist = String(event.queryStringParameters?.artist || '').trim().slice(0, 120);
  const title = String(event.queryStringParameters?.title || '').trim().slice(0, 180);

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=600',
  };

  if (!artist || !title) {
    return { statusCode: 200, headers, body: JSON.stringify({ lyrics: null }) };
  }

  try {
    const lyrics = await fetchLyricsText(artist, title);
    return { statusCode: 200, headers, body: JSON.stringify({ lyrics }) };
  } catch {
    return { statusCode: 200, headers, body: JSON.stringify({ lyrics: null }) };
  }
}
