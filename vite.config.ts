import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { searchYouTubeVideos } from './server/utils/youtubeSearch.js';
import { fetchLyricsText } from './server/utils/lyrics.js';

const attachApiMiddleware = (middlewares) => {
  middlewares.use('/api/lyrics', async (req, res, next) => {
    if (req.method !== 'GET') return next();
    const requestUrl = new URL(req.url || '', 'http://localhost');
    const artist = (requestUrl.searchParams.get('artist') || '').trim().slice(0, 120);
    const title = (requestUrl.searchParams.get('title') || '').trim().slice(0, 180);

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.statusCode = 200;
    if (!artist || !title) {
      res.end(JSON.stringify({ lyrics: null }));
      return;
    }

    try {
      const lyrics = await fetchLyricsText(artist, title);
      res.end(JSON.stringify({ lyrics }));
    } catch {
      res.end(JSON.stringify({ lyrics: null }));
    }
  });

  middlewares.use('/api/search', async (req, res, next) => {
    if (req.method !== 'GET') return next();
    const requestUrl = new URL(req.url || '', 'http://localhost');
    const query = (requestUrl.searchParams.get('q') || '').trim().slice(0, 120);
    const limit = Math.min(Math.max(Number(requestUrl.searchParams.get('limit') || 15), 1), 25);

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (!query) {
      res.statusCode = 200;
      res.end('[]');
      return;
    }

    try {
      const songs = await searchYouTubeVideos(query, limit);
      res.statusCode = 200;
      res.end(JSON.stringify(songs));
    } catch {
      res.statusCode = 200;
      res.end('[]');
    }
  });
};

const vixoApiPlugin = () => ({
  name: 'vixo-api-middleware',
  configureServer(server) {
    attachApiMiddleware(server.middlewares);
  },
  configurePreviewServer(server) {
    attachApiMiddleware(server.middlewares);
  },
});

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
  plugins: [vixoApiPlugin(), react()],
  resolve: {
    alias: {
      '@': path.resolve('.', '.'),
    },
  },
});
