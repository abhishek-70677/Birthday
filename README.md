# HeartCraft Gift Studio

An interactive birthday and love gift card creator with a live customization studio, QR code generation, and a 13-stage interactive gift experience.

## Features

- **13-Stage Interactive Experience** (`bd/public/gift-engine.js`):
  1. Heart QR Card
  2. 4-Digit Passcode Lock
  3. Countdown Timer
  4. Greeting & Playful Question
  5. 4-Balloon Word Reveal
  6. Interactive Birthday Candle
  7. Rose Bouquet with Floating Notes
  8. Interactive Wish Jar (persisted via API)
  9. Scratch-Off Secret Message
  10. Sketch Reveal
  11. Heartfelt Letter
  12. Polaroid Memory Gallery (up to 11 photos)
  13. Final Gift Box Reveal
- **Gift Studio (`/create`)**: Live mobile preview, theme switcher (`cute-sweet`, `miles-apart`, `sky-dream`), content editor, photo uploads, saved gifts list, and QR/link generator.
- **Shareable Gift Links (`/gift/:id`)**: Dedicated full-screen gift experience with view tracking and audio toggle.

## Project Structure

```text
.
├── README.md
└── bd/
    ├── data/
    │   └── gifts.json          # Persisted gift configurations
    ├── photos/                 # Polaroid memory images served at /photos
    ├── public/
    │   ├── create.html         # Studio UI
    │   ├── gift.html           # Standalone gift experience page
    │   ├── gift-engine.js      # 13-stage interactive engine
    │   ├── gift-engine.css
    │   ├── studio.js           # Studio state and preview controller
    │   └── studio.css
    ├── package.json
    ├── server.js               # Express server and REST API
    ├── sketch.jpg              # Default sketch image
    └── vercel.json             # Vercel deployment configuration
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended, ES modules enabled)
- npm

### Local Development

```bash
cd bd
npm install
npm start
```

For auto-reload during development:

```bash
cd bd
npm run dev
```

Once running, the server listens on `http://localhost:3000` (or `process.env.PORT`):

- `/` — Default gift experience (`butterflyy`)
- `/create` — HeartCraft Studio to preview, customize, and generate gift links/QR codes
- `/gift/:id` — View a specific gift by ID

## API Endpoints

- `GET /api/health` — Health check
- `GET /api/gifts` — List saved gift summaries
- `GET /api/gifts/:id` — Fetch a gift by ID (pass `?view=1` to increment view count)
- `POST /api/gifts` — Create a new gift and return its share URL and QR data URL
- `PUT /api/gifts/:id` — Update an existing gift
- `DELETE /api/gifts/:id` — Delete a gift (protected for default `butterflyy` demo)
- `POST /api/gifts/:id/wish` — Add a wish to a gift's wish jar
- `GET /api/photos` — List up to 11 image URLs from `bd/photos`
- `GET /api/qr?text=...` — Generate a QR code data URL

## Deployment

The `bd/vercel.json` configuration routes all requests to `server.js` using `@vercel/node` and bundles `public/**`, `photos/**`, `data/**`, and `sketch.jpg`. When running on Vercel (`process.env.VERCEL`), runtime gift data is stored in `/tmp/heartcraft-data/gifts.json` seeded from `bd/data/gifts.json`.
