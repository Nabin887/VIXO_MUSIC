import { searchYouTubeVideos } from '../../server/utils/youtubeSearch.js';

export async function handler(event) {
  const query = String(event.queryStringParameters?.q || '').trim().slice(0, 120);
  const limit = Math.min(Math.max(Number(event.queryStringParameters?.limit) || 15, 1), 25);

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=120',
  };

  if (!query) {
    return { statusCode: 200, headers, body: '[]' };
  }

  try {
    const songs = await searchYouTubeVideos(query, limit);
    return { statusCode: 200, headers, body: JSON.stringify(songs) };
  } catch {
    return { statusCode: 200, headers, body: '[]' };
  }
}
