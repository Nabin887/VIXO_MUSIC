# VIXO MUSIC

**VIXO Music** — A modern music, podcast, and audiobook streaming platform built with React 19, TypeScript, Vite, and YouTube embedded playback.

## Features

- **Home Feed (`All` | `Music` | `Podcasts & Shows` | `Audiobooks`)**
  - Spotify-style compact quick-pick grid at top
  - Location + Activity Mix (`Home`, `Gym`, `Driving`, `Traveling`)
  - Latest & Trending Music shelf
  - Top Podcast Channels & playable full episodes
  - Popular Audiobooks with genre filters & search
- **Search**
  - Live search powered by `/api/search` (built into Vite dev/preview, Express server, and Netlify Functions)
  - Separate **Songs**, **Artists**, and **Albums** tabs
  - Artist/Channel detail pages with **Artist Playlists** (`This Is <Artist>`, `Top Hits`)
  - Album detail pages with **Play Album**, **Save Album**, and **Save as Playlist**
  - Shorts, Reels, TikTok, and reaction-video filtering + duplicate removal
- **Library**
  - Create custom playlists and add/remove any song, podcast, or audiobook
  - Like songs (**Liked Songs**), follow **Artists**, save **Albums**, and save **Artist Playlists**
  - Listening history automatically split into **All**, **Music**, **Podcasts**, and **Audiobooks**
- **Music Player & Background Controls**
  - Play/pause, next/prev, seek bar, volume slider (desktop), shuffle, repeat (`off` / `all` / `one`), drag-and-drop queue, lyrics view, and playback error/buffering states
  - **Media Session API** metadata and lock-screen / media-key controls (`play`, `pause`, `previoustrack`, `nexttrack`, `seekto`, `seekbackward`, `seekforward`)
  - Persistent player container mounted across all page navigation
- **Progressive Web App (PWA)**
  - `manifest.webmanifest`, VIXO app icons (`192x192`, `512x512`, `apple-touch-icon`, SVG logo)
  - Service worker (`public/sw.js`) with offline fallback page (`public/offline.html`)
  - Never caches `/api/` responses or private user data
  - Install prompt button in Top Bar and Sidebar (with iOS/browser guide)

## Run Locally

### Prerequisites
- Node.js 20+
- npm 10+

### Setup
```bash
git clone https://github.com/Nabin887/VIXO_MUSIC.git
cd VIXO_MUSIC
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Search (`/api/search`) and lyrics (`/api/lyrics`) work automatically inside Vite dev and preview servers — no separate backend process is required for local development.

### Optional Express API Server
```bash
cd server
npm install
cp .env.example .env
npm start
```

### Scripts
- `npm run dev` — Start development server on port `3000`
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview production build locally with `/api/search` and `/api/lyrics`

## Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`):

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Web Client ID for Google Sign-In |
| `VITE_YOUTUBE_API_KEY` | Optional | HTTP-referrer-restricted YouTube Data API v3 key |
| `GEMINI_API_KEY` | Optional | Server-side Gemini API key (do **not** expose in client bundle) |

> **Security Note:** If a `VITE_GEMINI_API_KEY` was previously used in a frontend `.env.local`, revoke/rotate it in Google AI Studio and keep any replacement key server-side only.

## Deployment (Netlify Free Tier)

This repository includes [netlify.toml](netlify.toml) and serverless functions:
- `netlify/functions/search.mjs` → `/api/search`
- `netlify/functions/lyrics.mjs` → `/api/lyrics`

1. Connect `https://github.com/Nabin887/VIXO_MUSIC` in Netlify.
2. Build command: `npm run build`, Publish directory: `dist`.
3. Add any optional environment variables in Netlify Site Settings (never commit secrets).
4. Security headers (`HSTS`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) are preconfigured in `netlify.toml`.

## Important Limitations & Transparency

- **Authentication:** Local accounts use salted PBKDF2-SHA256 hashing in browser `localStorage` so plain-text passwords are never stored. For a real multi-device public launch with user accounts, connect a backend database + server-side JWT/session auth and server-side Google ID token verification.
- **Background Playback:** Desktop browsers keep playing when minimized with Media Session controls active. On mobile browsers (especially iOS Safari / Android Chrome), the OS may pause hidden YouTube iframe tabs depending on battery/power policies. Raw YouTube audio extraction is intentionally **not** used in order to respect YouTube Terms of Service.
- **Android APK:** An Android APK is **not** built yet in this repository. To build a signed APK, wrap `dist/` with Capacitor (using an Android native audio/foreground service solution that complies with streaming platform terms), configure your keystore via GitHub Secrets, and test on a real Android device before publishing to GitHub Releases.

## GitHub Releases

Pushing a version tag (e.g. `v1.0.0`) triggers `.github/workflows/ci-release.yml`, which typechecks, builds `dist/`, archives it, and creates a **draft** GitHub Release at:
https://github.com/Nabin887/VIXO_MUSIC/releases

## Developer

Designed and developed by **Mr. NABIN**.
