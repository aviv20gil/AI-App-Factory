// Tiny JSON-file "database" for the MVP — good enough for a single-server
// demo. Swap this module out for a real database when the project grows
// (see README "Next steps").
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { seedApps } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'data', 'apps.json');

async function ensureFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    const seeded = seedApps.map((app) => ({
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      ...app,
    }));
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(seeded, null, 2));
  }
}

async function readAll() {
  await ensureFile();
  const raw = await fs.readFile(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

async function writeAll(apps) {
  await fs.writeFile(DATA_FILE, JSON.stringify(apps, null, 2));
}

export function trendingScore(app) {
  return app.likes * 3 + app.plays * 1 + app.remixCount * 5;
}

export async function listApps({ sort = 'trending', category = null } = {}) {
  let apps = await readAll();
  if (category) apps = apps.filter((a) => a.category === category);
  if (sort === 'new') {
    apps.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else {
    apps.sort((a, b) => trendingScore(b) - trendingScore(a));
  }
  return apps;
}

export async function getApp(id) {
  const apps = await readAll();
  return apps.find((a) => a.id === id) || null;
}

export async function createApp(data) {
  const apps = await readAll();
  const app = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    likes: 0,
    plays: 0,
    remixCount: 0,
    remixOf: null,
    creator: 'אתה',
    ...data,
  };
  apps.push(app);

  if (app.remixOf) {
    const parent = apps.find((a) => a.id === app.remixOf);
    if (parent) parent.remixCount = (parent.remixCount || 0) + 1;
  }

  await writeAll(apps);
  return app;
}

export async function likeApp(id) {
  const apps = await readAll();
  const app = apps.find((a) => a.id === id);
  if (!app) return null;
  app.likes += 1;
  await writeAll(apps);
  return app;
}

export async function playApp(id) {
  const apps = await readAll();
  const app = apps.find((a) => a.id === id);
  if (!app) return null;
  app.plays += 1;
  await writeAll(apps);
  return app;
}
