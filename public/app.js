// ---- Small state ----
let currentCategory = '';
let currentPreview = null; // { title, emoji, category, html, prompt, remixOf }
let currentRemixOf = null; // { id, title } when creating a remix
let likedIds = new Set(JSON.parse(localStorage.getItem('likedApps') || '[]'));

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

// ---- Tabs ----
$$('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});
function switchTab(tab) {
  $$('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`));
}

// ---- Trending feed ----
async function loadFeed() {
  const grid = $('#app-grid');
  grid.innerHTML = '<p style="color:var(--text-muted)">טוען...</p>';
  const qs = currentCategory ? `?category=${encodeURIComponent(currentCategory)}` : '';
  const res = await fetch(`/api/apps${qs}`);
  const apps = await res.json();
  grid.innerHTML = '';
  apps.forEach((app, i) => grid.appendChild(renderCard(app, i + 1)));
}

function renderCard(app, rank) {
  const card = document.createElement('div');
  card.className = 'app-card';
  card.innerHTML = `
    <div class="rank">#${rank} טרנדי</div>
    <div class="emoji">${app.emoji || '✨'}</div>
    <div class="title">${escapeHtml(app.title)}</div>
    <div class="meta">
      <span>❤️ ${app.likes}</span>
      <span>👁️ ${app.plays}</span>
      ${app.remixCount ? `<span>🔀 ${app.remixCount}</span>` : ''}
    </div>
    ${app.remixOf ? '<div class="remix-tag">🔀 רימיקס</div>' : ''}
  `;
  card.addEventListener('click', () => openPlayModal(app.id));
  return card;
}

$$('#category-filters .chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    currentCategory = chip.dataset.cat;
    $$('#category-filters .chip').forEach((c) => c.classList.toggle('active', c === chip));
    loadFeed();
  });
});

function escapeHtml(str = '') {
  return str.replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

// ---- Create flow ----
$$('.example-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    $('#prompt-input').value = chip.textContent.replace(/^\p{Emoji}\s*/u, '');
    $('#prompt-input').focus();
  });
});

$('#cancel-remix').addEventListener('click', () => {
  currentRemixOf = null;
  $('#remix-banner').classList.add('hidden');
  $('#create-heading').textContent = '✨ ספר/י לי איזו אפליקציה תרצה/י!';
  $('#create-subtitle').textContent = 'תכתוב/י במילים שלך — ואני אבנה לך אפליקציה או משחק קטן שרצים ישר בדפדפן.';
  $('#prompt-input').placeholder = 'לדוגמה: אני רוצה משחק שבו אני חייזר שאוסף כוכבים בחלל...';
});

$('#generate-btn').addEventListener('click', handleGenerate);

async function handleGenerate() {
  const prompt = $('#prompt-input').value.trim();
  $('#generate-error').classList.add('hidden');
  if (!prompt) {
    showError('כתבו קודם רעיון לאפליקציה או משחק 🙂');
    return;
  }

  $('#generate-btn').disabled = true;
  $('#loading-state').classList.remove('hidden');
  $('#preview-state').classList.add('hidden');

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, remixOfId: currentRemixOf?.id || null }),
    });
    const data = await res.json();

    if (!res.ok || data.error) {
      showError(data.error || 'משהו השתבש. נסו שוב.');
      return;
    }

    currentPreview = data;
    $('#preview-emoji').textContent = data.emoji;
    $('#preview-title').textContent = data.title;
    $('#preview-frame').srcdoc = data.html;
    $('#publish-success').classList.add('hidden');
    $('#preview-state').classList.remove('hidden');
  } catch (err) {
    console.error(err);
    showError('לא הצלחנו להתחבר לשרת. נסו שוב.');
  } finally {
    $('#generate-btn').disabled = false;
    $('#loading-state').classList.add('hidden');
  }
}

function showError(msg) {
  const el = $('#generate-error');
  el.textContent = msg;
  el.classList.remove('hidden');
}

$('#retry-btn').addEventListener('click', () => {
  $('#preview-state').classList.add('hidden');
  $('#prompt-input').focus();
});

$('#publish-btn').addEventListener('click', async () => {
  if (!currentPreview) return;
  $('#publish-btn').disabled = true;
  try {
    const res = await fetch('/api/apps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(currentPreview),
    });
    if (!res.ok) throw new Error('publish failed');
    $('#publish-success').classList.remove('hidden');
    setTimeout(() => {
      resetCreateView();
      switchTab('trending');
      loadFeed();
    }, 1200);
  } catch (err) {
    console.error(err);
    showError('הפרסום נכשל. נסו שוב.');
  } finally {
    $('#publish-btn').disabled = false;
  }
});

function resetCreateView() {
  currentPreview = null;
  currentRemixOf = null;
  $('#prompt-input').value = '';
  $('#preview-state').classList.add('hidden');
  $('#remix-banner').classList.add('hidden');
  $('#create-heading').textContent = '✨ ספר/י לי איזו אפליקציה תרצה/י!';
}

// ---- Play modal ----
async function openPlayModal(id) {
  const res = await fetch(`/api/apps/${id}`);
  if (!res.ok) return;
  const app = await res.json();

  $('#modal-emoji').textContent = app.emoji;
  $('#modal-title').textContent = app.title;
  $('#modal-frame').srcdoc = app.html;
  $('#modal-like-count').textContent = app.likes;
  $('#modal-play-count').textContent = app.plays;
  $('#modal-like').classList.toggle('liked', likedIds.has(app.id));
  $('#modal-like').innerHTML = `${likedIds.has(app.id) ? '❤️' : '🤍'} <span id="modal-like-count">${app.likes}</span>`;
  $('#play-modal').dataset.appId = app.id;
  $('#play-modal').classList.remove('hidden');

  fetch(`/api/apps/${id}/play`, { method: 'POST' })
    .then((r) => r.json())
    .then((d) => { $('#modal-play-count').textContent = d.plays; })
    .catch(() => {});
}

$('#modal-close').addEventListener('click', closePlayModal);
$('#play-modal').addEventListener('click', (e) => {
  if (e.target.id === 'play-modal') closePlayModal();
});
function closePlayModal() {
  $('#play-modal').classList.add('hidden');
  $('#modal-frame').srcdoc = '';
}

$('#modal-like').addEventListener('click', async () => {
  const id = $('#play-modal').dataset.appId;
  if (likedIds.has(id)) return; // one like per app per browser
  const res = await fetch(`/api/apps/${id}/like`, { method: 'POST' });
  const data = await res.json();
  likedIds.add(id);
  localStorage.setItem('likedApps', JSON.stringify([...likedIds]));
  $('#modal-like').innerHTML = `❤️ <span id="modal-like-count">${data.likes}</span>`;
});

$('#modal-remix').addEventListener('click', async () => {
  const id = $('#play-modal').dataset.appId;
  const res = await fetch(`/api/apps/${id}`);
  const app = await res.json();
  currentRemixOf = { id: app.id, title: app.title };
  closePlayModal();
  switchTab('create');
  $('#remix-banner').classList.remove('hidden');
  $('#remix-title').textContent = `${app.emoji} ${app.title}`;
  $('#create-heading').textContent = '🔀 מה תרצה/י לשנות?';
  $('#create-subtitle').textContent = 'תאר/י מה להוסיף או לשנות באפליקציה, ונבנה לך גרסה חדשה.';
  $('#prompt-input').placeholder = 'לדוגמה: תוסיף למשחק זומבים במקום חייזרים...';
  $('#prompt-input').value = '';
  $('#prompt-input').focus();
});

// ---- Init ----
loadFeed();
