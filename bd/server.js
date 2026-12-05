import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import QRCode from 'qrcode';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL ? '/tmp/heartcraft-data' : path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'gifts.json');
const SEED_FILE = path.join(__dirname, 'data', 'gifts.json');
const PHOTOS_DIR = path.join(__dirname, 'photos');

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/photos', express.static(PHOTOS_DIR));

const DEFAULT_GIFT = {
  id: 'butterflyy',
  recipientName: 'Butterflyy',
  senderName: 'Your Secret Admirer',
  occasionTitle: 'Happy Birthday, Butterflyy',
  passcode: '2026',
  countdownMinutes: 217,
  theme: 'cute-sweet',
  questionText: "Are you excited for what's next?",
  balloonWords: ['You', 'are', 'so', 'special!'],
  bouquetTitle: 'Your Rose Bouquet',
  bouquetNotes: [
    'Forever yours',
    'You make my world beautiful',
    'You are my sunshine',
    'Happy Birthday, Butterflyy',
    "I'm lucky to have you",
    'My favorite person'
  ],
  sketchImage: '/sketch.jpg',
  sketchCaption: 'A little sketch of my favorite smile',
  scratchMessage: 'Your smile lights up my whole world — and you forever hold my heart!',
  wishes: [],
  polaroidCaptions: [
    'My favorite moment with you',
    'Every smile of yours is my treasure',
    'Forever grateful for this memory',
    'You make ordinary days magical',
    'Always & forever, my favorite person',
    'The kind of happiness I never want to lose',
    'With you, every place feels like home',
    'Still my favorite person in the whole world',
    'Holding onto this memory forever',
    'You are my sunshine on every cloudy day',
    'Here is to a lifetime of more smiles together'
  ],
  polaroidDates: [
    'Special Day',
    'Unforgettable',
    'Pure Magic',
    'Together',
    'Always',
    'My Heart',
    'Best Time',
    'Forever',
    'Cherished',
    'Sunshine',
    'Us'
  ],
  polaroidPhotos: [],
  letterHeading: 'A Message From My Heart',
  letterBody: `Happy Birthday mera bachhaaa❤️\nI Love You so muchhhh❤️🥹\n\nme is msg me gpt use nhi karna chata\n\nPata hai, thumare aane se kitna kuch badal gaya. October mere liye sirf ek month nahi hai, me us month ko kabhi nhi bhul sakta or na he voh Moments . Tum meri October ho aur hamesha rahogi. ❤️\n\nMain tumse bohot bohot pyaar karta hu, shayad jitna kabhi words mein bata bhi nahi pata. Mujhe pata hai main perfect nahi hu, mujhse galtiyan hoti hain, lekin main tumhare liye khud ko better banana chahta hu. Me chata hu tu hamesha khush rhe or aaj ka day tera sbse best day ho........my butterflyyyy...my moon\n\nwords limited hai but meri feelings nhi\n\nThank you meri life mein aane ke liye. I genuinely feel lucky ki tum meri life mein ho mere sath ho.\n\nI LOVE YOU SOOO MUCH MERI OCTOBER. ❤️🫂\n\nOnce again, Happiest Birthday meri jaan! ❤️🥹`,
  giftTitle: 'One Last Thing...',
  giftTapsRequired: 2,
  finalCaption: 'Lots of love for you',
  finalSubcaption: 'Once again, Happy Birthday Butterflyy!',
  musicEnabled: true,
  views: 12,
  createdAt: new Date().toISOString()
};

async function loadSeedGifts() {
  try {
    const seedRaw = await fs.readFile(SEED_FILE, 'utf8');
    const parsed = JSON.parse(seedRaw);
    if (Array.isArray(parsed) && parsed.length) return parsed;
  } catch {
    // Fallback to DEFAULT_GIFT
  }
  return [DEFAULT_GIFT];
}

async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    const initial = IS_VERCEL ? await loadSeedGifts() : [DEFAULT_GIFT];
    await fs.writeFile(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
  }
}

async function readGifts() {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, 'utf8');
  let gifts;
  try {
    const parsed = JSON.parse(raw);
    gifts = Array.isArray(parsed) ? parsed : await loadSeedGifts();
  } catch {
    gifts = await loadSeedGifts();
  }

  if (!gifts.some((g) => g && g.id === 'butterflyy')) {
    const seed = await loadSeedGifts();
    const butterfly = seed.find((g) => g && g.id === 'butterflyy') || DEFAULT_GIFT;
    gifts.push(butterfly);
  }

  return gifts;
}

async function writeGifts(gifts) {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(gifts, null, 2), 'utf8');
}

function sanitizeGiftPayload(body, existing = {}) {
  const recipientName = String(body.recipientName ?? existing.recipientName ?? 'Butterflyy').trim().slice(0, 40) || 'Butterflyy';
  const rawPin = String(body.passcode ?? existing.passcode ?? '2026').replace(/\D/g, '').slice(0, 4);
  const passcode = rawPin.length === 4 ? rawPin : '2026';
  const allowedThemes = new Set(['cute-sweet', 'miles-apart', 'sky-dream']);
  const theme = allowedThemes.has(body.theme) ? body.theme : (existing.theme || 'cute-sweet');

  const balloonWords = Array.isArray(body.balloonWords) && body.balloonWords.length === 4
    ? body.balloonWords.map((w, i) => String(w || ['You', 'are', 'so', 'special!'][i]).trim().slice(0, 20))
    : (existing.balloonWords || ['You', 'are', 'so', 'special!']);

  const bouquetNotes = Array.isArray(body.bouquetNotes) && body.bouquetNotes.length === 6
    ? body.bouquetNotes.map((n, i) => String(n || DEFAULT_GIFT.bouquetNotes[i]).trim().slice(0, 60))
    : (existing.bouquetNotes || DEFAULT_GIFT.bouquetNotes);

  const sketchImage = typeof body.sketchImage === 'string' && (body.sketchImage.startsWith('data:image/') || body.sketchImage === '/sketch.jpg')
    ? body.sketchImage.slice(0, 2_500_000)
    : (body.sketchImage === '' ? '/sketch.jpg' : (existing.sketchImage || '/sketch.jpg'));

  return {
    id: existing.id || crypto.randomBytes(4).toString('hex'),
    recipientName,
    senderName: String(body.senderName ?? existing.senderName ?? 'Someone Special').trim().slice(0, 40),
    occasionTitle: String(body.occasionTitle ?? existing.occasionTitle ?? `Happy Birthday, ${recipientName}`).trim().slice(0, 80),
    passcode,
    countdownMinutes: Math.max(1, Math.min(1440, Number(body.countdownMinutes ?? existing.countdownMinutes ?? 217) || 217)),
    theme,
    questionText: String(body.questionText ?? existing.questionText ?? "Are you excited for what's next?").trim().slice(0, 100),
    balloonWords,
    bouquetTitle: String(body.bouquetTitle ?? existing.bouquetTitle ?? 'Your Rose Bouquet').trim().slice(0, 50),
    bouquetNotes,
    sketchImage,
    sketchCaption: String(body.sketchCaption ?? existing.sketchCaption ?? 'A little sketch of my favorite smile').trim().slice(0, 90),
    scratchMessage: String(body.scratchMessage ?? existing.scratchMessage ?? DEFAULT_GIFT.scratchMessage).trim().slice(0, 180),
    wishes: Array.isArray(existing.wishes) ? existing.wishes : [],
    polaroidCaptions: Array.isArray(body.polaroidCaptions) && body.polaroidCaptions.length
      ? body.polaroidCaptions.slice(0, 11).map((c) => String(c || '').trim().slice(0, 80))
      : (existing.polaroidCaptions || DEFAULT_GIFT.polaroidCaptions),
    polaroidDates: Array.isArray(body.polaroidDates) && body.polaroidDates.length
      ? body.polaroidDates.slice(0, 11).map((d) => String(d || '').trim().slice(0, 30))
      : (existing.polaroidDates || DEFAULT_GIFT.polaroidDates),
    polaroidPhotos: Array.isArray(body.polaroidPhotos)
      ? body.polaroidPhotos.slice(0, 11).filter((p) => typeof p === 'string' && p.startsWith('data:image/'))
      : (existing.polaroidPhotos || []),
    letterHeading: String(body.letterHeading ?? existing.letterHeading ?? 'A Message From My Heart').trim().slice(0, 60),
    letterBody: String(body.letterBody ?? existing.letterBody ?? DEFAULT_GIFT.letterBody).trim().slice(0, 3000),
    giftTitle: String(body.giftTitle ?? existing.giftTitle ?? 'One Last Thing...').trim().slice(0, 50),
    giftTapsRequired: Math.max(1, Math.min(5, Number(body.giftTapsRequired ?? existing.giftTapsRequired ?? 2) || 2)),
    finalCaption: String(body.finalCaption ?? existing.finalCaption ?? 'Lots of love for you').trim().slice(0, 80),
    finalSubcaption: String(body.finalSubcaption ?? existing.finalSubcaption ?? `Once again, Happy Birthday ${recipientName}!`).trim().slice(0, 100),
    musicEnabled: body.musicEnabled !== undefined ? Boolean(body.musicEnabled) : (existing.musicEnabled ?? true),
    views: existing.views ?? 0,
    createdAt: existing.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/gifts', async (_req, res) => {
  const gifts = await readGifts();
  const summaries = gifts.map((g) => ({
    id: g.id,
    recipientName: g.recipientName,
    occasionTitle: g.occasionTitle,
    theme: g.theme,
    views: g.views || 0,
    wishes: Array.isArray(g.wishes) ? g.wishes : [],
    createdAt: g.createdAt
  }));
  res.json({ gifts: summaries });
});

app.get('/api/gifts/:id', async (req, res) => {
  const gifts = await readGifts();
  const idx = gifts.findIndex((g) => g.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Gift not found' });
  }
  if (req.query.view === '1') {
    gifts[idx].views = (gifts[idx].views || 0) + 1;
    try {
      await writeGifts(gifts);
    } catch {
      // Non-fatal if view count cannot be persisted
    }
  }
  res.json({ gift: gifts[idx] });
});

app.post('/api/gifts', async (req, res) => {
  const gifts = await readGifts();
  const newGift = sanitizeGiftPayload(req.body || {});
  gifts.unshift(newGift);
  await writeGifts(gifts);

  const origin = `${req.protocol}://${req.get('host')}`;
  const shareUrl = `${origin}/gift/${newGift.id}`;
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    width: 280,
    margin: 1,
    color: { dark: '#8b1236', light: '#ffffff' }
  });

  res.status(201).json({ id: newGift.id, gift: newGift, shareUrl, qrDataUrl });
});

app.put('/api/gifts/:id', async (req, res) => {
  const gifts = await readGifts();
  const idx = gifts.findIndex((g) => g.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Gift not found' });
  }
  gifts[idx] = sanitizeGiftPayload(req.body || {}, gifts[idx]);
  await writeGifts(gifts);
  res.json({ gift: gifts[idx] });
});

app.delete('/api/gifts/:id', async (req, res) => {
  if (req.params.id === 'butterflyy') {
    return res.status(400).json({ error: 'Default demo gift cannot be deleted' });
  }
  const gifts = await readGifts();
  const filtered = gifts.filter((g) => g.id !== req.params.id);
  if (filtered.length === gifts.length) {
    return res.status(404).json({ error: 'Gift not found' });
  }
  await writeGifts(filtered);
  res.json({ ok: true });
});

app.post('/api/gifts/:id/wish', async (req, res) => {
  const wishText = String(req.body?.wish || '').trim().slice(0, 200);
  if (!wishText) {
    return res.status(400).json({ error: 'Wish text is required' });
  }
  const gifts = await readGifts();
  const idx = gifts.findIndex((g) => g.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Gift not found' });
  }
  if (!Array.isArray(gifts[idx].wishes)) gifts[idx].wishes = [];
  gifts[idx].wishes.unshift({ text: wishText, createdAt: new Date().toISOString() });
  await writeGifts(gifts);
  res.status(201).json({ ok: true, wishes: gifts[idx].wishes });
});

app.get('/sketch.jpg', (_req, res) => {
  res.sendFile(path.join(__dirname, 'sketch.jpg'));
});

app.get('/api/photos', async (_req, res) => {
  await fs.mkdir(PHOTOS_DIR, { recursive: true });
  const entries = await fs.readdir(PHOTOS_DIR);
  const imageExts = /\.(jpe?g|png|webp|gif)$/i;
  const files = entries.filter((f) => imageExts.test(f)).sort().slice(0, 11);
  res.json({
    photos: files.map((f) => `/photos/${encodeURIComponent(f)}`)
  });
});

app.get('/api/qr', async (req, res) => {
  const text = String(req.query.text || '').trim();
  if (!text) {
    return res.status(400).json({ error: 'Missing text query parameter' });
  }
  const dark = /^#[0-9a-fA-F]{6}$/.test(String(req.query.dark || '')) ? req.query.dark : '#7a0f2e';
  const dataUrl = await QRCode.toDataURL(text, {
    width: 300,
    margin: 1,
    color: { dark, light: '#ffffff' }
  });
  res.json({ dataUrl });
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'gift.html'));
});

app.get('/create', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'create.html'));
});

app.get('/gift/:id', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'gift.html'));
});

if (!IS_VERCEL) {
  app.listen(PORT, () => {
    console.log(`HeartCraft Gift Studio running at http://localhost:${PORT}`);
  });
}

export default app;
