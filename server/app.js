import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import searchRoutes from './routes/search.js';
import { fetchLyricsText } from './utils/lyrics.js';

const app = express();
const isProd = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '100kb' }));

const defaultOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000'];
const envOrigins = [
  process.env.FRONTEND_URL,
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : []),
]
  .map((o) => String(o || '').trim())
  .filter(Boolean);
const allowedOrigins = new Set([...defaultOrigins, ...envOrigins]);

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / server-to-server / curl requests without Origin header
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET'],
    optionsSuccessStatus: 204,
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

app.use('/api/search', searchRoutes);

app.get('/api/lyrics', async (req, res) => {
  const artist = String(req.query.artist || '').trim().slice(0, 120);
  const title = String(req.query.title || '').trim().slice(0, 180);

  if (!artist || !title) {
    res.json({ lyrics: null });
    return;
  }

  try {
    const lyrics = await fetchLyricsText(artist, title);
    res.json({ lyrics });
  } catch {
    res.json({ lyrics: null });
  }
});

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'vixo-music-api' }));
app.get('/', (_req, res) => res.json({ ok: true, service: 'vixo-music-api' }));

// Global error handler — never leak stack traces or internal details
app.use((err, _req, res, _next) => {
  if (!isProd) {
    console.warn('API error:', err?.message || err);
  }
  const status = err?.message === 'Origin not allowed by CORS' ? 403 : 500;
  res.status(status).json({ error: status === 403 ? 'Forbidden origin' : 'Internal server error' });
});

const PORT = Number(process.env.PORT) || 4000;
app.listen(PORT, () => console.log(`VIXO API server listening on port ${PORT}`));
