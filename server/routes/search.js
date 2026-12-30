import express from 'express';
import { searchYouTubeVideos } from '../utils/youtubeSearch.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const query = String(req.query.q || '').trim();
  const maxResults = Math.min(Math.max(Number(req.query.limit) || 15, 1), 25);

  if (!query) return res.json([]);

  try {
    const songs = await searchYouTubeVideos(query, maxResults);
    res.json(songs);
  } catch (error) {
    console.warn('Server-side YouTube search unavailable; frontend will use local tracks:', error.message);
    // Return an empty successful response so the UI can fall back cleanly
    // without displaying a failed network request in the browser console.
    res.json([]);
  }
});

export default router;
