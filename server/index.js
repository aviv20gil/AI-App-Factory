import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateApp } from './generator.js';
import { checkPromptSafety } from './safety.js';
import { listApps, getApp, createApp, likeApp, playApp } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// --- API ---------------------------------------------------------------

// Generate a new app/game from a plain-language prompt (does NOT publish it —
// the client decides whether to publish after previewing it).
app.post('/api/generate', async (req, res) => {
  const { prompt, remixOfId } = req.body || {};

  const safety = checkPromptSafety(prompt);
  if (!safety.ok) {
    return res.status(400).json({ error: safety.reason });
  }

  let remixContext = null;
  if (remixOfId) {
    const original = await getApp(remixOfId);
    if (original) remixContext = { title: original.title, prompt: original.prompt };
  }

  try {
    const result = await generateApp({ prompt, remixContext });
    if (result.error) {
      return res.status(422).json({ error: result.error });
    }
    res.json({
      title: result.title,
      emoji: result.emoji,
      category: result.category,
      html: result.html,
      prompt,
      remixOf: remixContext ? remixOfId : null,
    });
  } catch (err) {
    console.error('Generation failed:', err);
    res.status(500).json({ error: 'משהו השתבש ביצירת האפליקציה. נסו שוב בעוד רגע.' });
  }
});

// Publish a previously generated app to the trending feed.
app.post('/api/apps', async (req, res) => {
  const { title, emoji, category, html, prompt, remixOf } = req.body || {};
  if (!title || !html || !prompt) {
    return res.status(400).json({ error: 'חסרים פרטים לפרסום האפליקציה.' });
  }
  const app_ = await createApp({ title, emoji, category, html, prompt, remixOf: remixOf || null });
  res.status(201).json(app_);
});

app.get('/api/apps', async (req, res) => {
  const { sort, category } = req.query;
  const apps = await listApps({ sort, category: category || null });
  // Don't ship full HTML payloads in the list view — keep the feed light.
  res.json(apps.map(({ html, ...rest }) => rest));
});

app.get('/api/apps/:id', async (req, res) => {
  const found = await getApp(req.params.id);
  if (!found) return res.status(404).json({ error: 'האפליקציה לא נמצאה.' });
  res.json(found);
});

app.post('/api/apps/:id/like', async (req, res) => {
  const updated = await likeApp(req.params.id);
  if (!updated) return res.status(404).json({ error: 'האפליקציה לא נמצאה.' });
  res.json({ likes: updated.likes });
});

app.post('/api/apps/:id/play', async (req, res) => {
  const updated = await playApp(req.params.id);
  if (!updated) return res.status(404).json({ error: 'האפליקציה לא נמצאה.' });
  res.json({ plays: updated.plays });
});

app.listen(PORT, () => {
  console.log(`🏭 AI App Factory listening on http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn('⚠️  ANTHROPIC_API_KEY is not set — generation will fail until you add it to .env');
  }
});
