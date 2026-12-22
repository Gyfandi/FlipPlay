import { apiFetch, loginRequest, session, ApiError } from './api.js';
import './style.css';

const app = document.querySelector('#app');
let catalog = [];
let busy = false;
let editingMediaId = null;
let searchTerm = '';
let notice = sessionStorage.getItem('flipplay_notice') || '';
sessionStorage.removeItem('flipplay_notice');

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
const typeLabel = type => ({ anime: 'Anime', manga: 'Manga', light_novel: 'Light Novel' })[type] || type;
const user = () => session.user();
const isCreator = () => session.role() === 'creator';
const setNotice = (message, kind = 'info') => { notice = message; render(); if (kind === 'success') setTimeout(() => { if (notice === message) { notice = ''; render(); } }, 3500); };
const flashMarkup = () => notice ? `<div class="notice ${notice.toLowerCase().includes('gagal') || notice.toLowerCase().includes('ditolak') || notice.toLowerCase().includes('berakhir') ? 'notice-error' : ''}" role="status">${escapeHtml(notice)}<button class="notice-close" data-action="dismiss" aria-label="Tutup">×</button></div>` : '';

function shell(content, active = 'catalog') {
  const loggedIn = Boolean(session.token());
  return `
    <header class="topbar"><a class="brand" href="/" data-link><span class="brand-mark">F</span><span>flip<span class="brand-accent">play</span></span></a>
      <nav class="nav-links"><a href="/" data-link class="${active === 'catalog' ? 'active' : ''}">Explore</a>${isCreator() ? `<a href="/creator/studio" data-link class="${active === 'studio' ? 'active' : ''}">Creator Studio</a>` : ''}</nav>
      <div class="nav-actions">${loggedIn ? `<span class="user-chip"><span class="avatar">${escapeHtml((user()?.name || 'F').slice(0,1).toUpperCase())}</span><span class="user-name">${escapeHtml(user()?.name || 'Pengguna')}</span></span><button class="btn btn-ghost btn-small" data-action="logout">Keluar</button>` : `<a class="btn btn-ghost btn-small" href="/login" data-link>Masuk</a><a class="btn btn-primary btn-small" href="/register" data-link>Daftar</a>`}</div>
    </header>
    <main class="page-wrap">${flashMarkup()}${content}</main>
    <footer class="footer"><span class="brand-mini">F</span><span>FlipPlay © 2026</span><span>Stories worth getting lost in.</span></footer>`;
}

function render() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/login') return renderLogin();
  if (path === '/register') return renderRegister();
  if (path === '/creator/studio') return renderStudio();
  renderCatalog();
}

function renderLogin() {
  app.innerHTML = `<div class="auth-layout"><section class="auth-visual"><a class="brand brand-light" href="/" data-link><span class="brand-mark">F</span><span>flip<span class="brand-accent">play</span></span></a><div class="visual-copy"><span class="eyebrow">YOUR NEXT OBSESSION STARTS HERE</span><h1>Find a story.<br><em>Feel everything.</em></h1><p>Jelajahi dunia anime, manga, dan light novel dalam satu tempat.</p></div><div class="visual-orbit orbit-one"></div><div class="visual-orbit orbit-two"></div><div class="visual-foot">A universe of stories, curated for you.</div></section>
    <section class="auth-panel"><div class="auth-box"><a class="back-link" href="/" data-link>← Kembali ke katalog</a><div class="auth-heading"><span class="eyebrow">WELCOME BACK</span><h2>Masuk ke FlipPlay</h2><p>Lanjutkan petualangan ceritamu.</p></div>${flashMarkup()}<form id="login-form" class="form-stack"><label>Email<input name="email" type="email" placeholder="nama@email.com" autocomplete="email" required></label><label>Password<div class="password-field"><input name="password" type="password" placeholder="Masukkan password" autocomplete="current-password" required><button class="password-toggle" type="button" data-toggle-password aria-label="Tampilkan password" aria-pressed="false"><span aria-hidden="true">◉</span></button></div></label><div id="form-message"></div><button class="btn btn-primary btn-full" type="submit" ${busy ? 'disabled' : ''}>${busy ? 'Memproses...' : 'Masuk'} <span>→</span></button></form><p class="auth-switch">Belum punya akun? <a href="/register" data-link>Daftar sekarang</a></p></div></section></div>`;
  document.querySelector('#login-form')?.addEventListener('submit', handleLogin);
  attachPasswordToggles();
}

function renderRegister() {
  app.innerHTML = `<div class="auth-layout"><section class="auth-visual"><a class="brand brand-light" href="/" data-link><span class="brand-mark">F</span><span>flip<span class="brand-accent">play</span></span></a><div class="visual-copy"><span class="eyebrow">JOIN THE COMMUNITY</span><h1>Every page<br>opens a <em>new world.</em></h1><p>Buat akun dan simpan perjalanan ceritamu bersama FlipPlay.</p></div><div class="visual-orbit orbit-one"></div><div class="visual-orbit orbit-two"></div><div class="visual-foot">A universe of stories, curated for you.</div></section>
    <section class="auth-panel"><div class="auth-box"><a class="back-link" href="/" data-link>← Kembali ke katalog</a><div class="auth-heading"><span class="eyebrow">CREATE ACCOUNT</span><h2>Bergabung dengan FlipPlay</h2><p>Registrasi akun baru. Role awal adalah user.</p></div>${flashMarkup()}<form id="register-form" class="form-stack"><label>Nama lengkap<input name="name" placeholder="Nama kamu" autocomplete="name" required maxlength="255"></label><label>Email<input name="email" type="email" placeholder="nama@email.com" autocomplete="email" required></label><label>Password<div class="password-field"><input name="password" type="password" placeholder="Minimal 8 karakter" autocomplete="new-password" required minlength="8"><button class="password-toggle" type="button" data-toggle-password aria-label="Tampilkan password" aria-pressed="false"><span aria-hidden="true">◉</span></button></div></label><label>Konfirmasi password<div class="password-field"><input name="password_confirmation" type="password" placeholder="Ulangi password" autocomplete="new-password" required><button class="password-toggle" type="button" data-toggle-password aria-label="Tampilkan password" aria-pressed="false"><span aria-hidden="true">◉</span></button></div></label><div id="form-message"></div><button class="btn btn-primary btn-full" type="submit" ${busy ? 'disabled' : ''}>${busy ? 'Mendaftarkan...' : 'Buat akun'} <span>→</span></button></form><p class="auth-switch">Sudah punya akun? <a href="/login" data-link>Masuk</a></p></div></section></div>`;
  document.querySelector('#register-form')?.addEventListener('submit', handleRegister);
  attachPasswordToggles();
}

function attachPasswordToggles() {
  document.querySelectorAll('[data-toggle-password]').forEach(toggle => {
    toggle.addEventListener('click', () => {
      const input = toggle.parentElement.querySelector('input');
      const showing = input.type === 'password';
      input.type = showing ? 'text' : 'password';
      toggle.setAttribute('aria-label', showing ? 'Sembunyikan password' : 'Tampilkan password');
      toggle.setAttribute('aria-pressed', String(showing));
      toggle.classList.toggle('is-visible', showing);
      toggle.innerHTML = showing ? '<span aria-hidden="true">◎</span>' : '<span aria-hidden="true">◉</span>';
    });
  });
}

async function handleLogin(event) {
  event.preventDefault(); if (busy) return;
  const form = event.currentTarget; const button = form.querySelector('button[type="submit"]');
  busy = true; button.disabled = true; button.innerHTML = '<span class="spinner"></span> Memeriksa akun...';
  try {
    const payload = await loginRequest(Object.fromEntries(new FormData(form)));
    session.save(payload);
    sessionStorage.setItem('flipplay_notice', `Selamat datang, ${payload.user.name}!`);
    location.href = '/';
  } catch (error) { showFormError(error); }
  finally { busy = false; if (button.isConnected) { button.disabled = false; button.innerHTML = 'Masuk <span>→</span>'; } }
}

async function handleRegister(event) {
  event.preventDefault(); if (busy) return;
  const form = event.currentTarget; const button = form.querySelector('button[type="submit"]');
  busy = true; button.disabled = true; button.textContent = 'Mendaftarkan...';
  try {
    const payload = Object.fromEntries(new FormData(form));
    await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    sessionStorage.setItem('flipplay_notice', 'Registrasi berhasil. Silakan login dengan akun baru.');
    location.href = '/login';
  } catch (error) { showFormError(error); }
  finally { busy = false; if (button.isConnected) { button.disabled = false; button.innerHTML = 'Buat akun <span>→</span>'; } }
}

function showFormError(error) {
  const target = document.querySelector('#form-message'); if (!target) return;
  if (error.errors && Object.keys(error.errors).length) {
    target.innerHTML = `<div class="field-error-summary">${Object.entries(error.errors).map(([field, messages]) => `<p><strong>${escapeHtml(field.replaceAll('.', ' '))}:</strong> ${escapeHtml(messages[0])}</p>`).join('')}</div>`;
  } else target.innerHTML = `<p class="inline-error">${escapeHtml(error.message || 'Terjadi kesalahan.')}</p>`;
}

async function renderCatalog() {
  app.innerHTML = shell(`<section class="hero"><div class="hero-content"><span class="eyebrow">WELCOME TO YOUR STORYVERSE</span><h1>Stories that stay<br><em>with you.</em></h1><p>Temukan anime, manga, dan light novel untuk petualangan berikutnya.</p><div class="hero-actions"><a class="btn btn-primary" href="#catalog" data-scroll>Jelajahi katalog <span>↓</span></a>${!session.token() ? `<a class="btn btn-outline" href="/register" data-link>Buat akun</a>` : ''}</div><div class="hero-stats"><div><strong>01</strong><span>Explore</span></div><div><strong>∞</strong><span>Possibilities</span></div><div><strong>YOU</strong><span>Choose the story</span></div></div></div><div class="hero-art"><div class="art-glow"></div><div class="art-card art-card-back"><span>VOL. 08</span><b>THE<br>UNKNOWN</b></div><div class="art-card art-card-front"><div class="art-sun"></div><span class="art-kicker">FLIPPLAY ORIGINAL</span><b>Beyond<br>the pages.</b><span class="art-bottom">A NEW CHAPTER AWAITS</span></div><div class="floating-tag">✦ CURATED WORLDS</div></div></section>
    <section class="catalog-section" id="catalog"><div class="section-heading"><div><span class="eyebrow">THE COLLECTION</span><h2>Explore the universe</h2><p>Temukan cerita yang cocok dengan mood-mu.</p></div><div class="catalog-count" id="catalog-count">Memuat katalog...</div></div><div class="catalog-toolbar"><div class="search-box"><span>⌕</span><input id="search-input" type="search" placeholder="Cari judul..." value="${escapeHtml(searchTerm)}"></div><div class="filter-chips"><button class="filter-chip active" data-filter="all">Semua</button><button class="filter-chip" data-filter="anime">Anime</button><button class="filter-chip" data-filter="manga">Manga</button><button class="filter-chip" data-filter="light_novel">Light Novel</button></div></div><div id="catalog-status" class="loading-state"><span class="spinner"></span> Mengambil katalog dari API...</div><div class="media-grid" id="media-grid"></div></section>`, 'catalog');
  document.querySelector('#search-input')?.addEventListener('input', event => { searchTerm = event.target.value; renderMediaCards(); });
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => { document.querySelectorAll('[data-filter]').forEach(item => item.classList.remove('active')); button.classList.add('active'); renderMediaCards(button.dataset.filter); }));
  try { await loadCatalog(); } catch (error) { const status = document.querySelector('#catalog-status'); if (status) status.innerHTML = `<div class="empty-state"><span>!</span><h3>Katalog belum dapat dimuat</h3><p>${escapeHtml(error.message)}</p><button class="btn btn-outline" data-action="retry">Coba lagi</button></div>`; }
}

async function loadCatalog() {
  const result = await apiFetch('/media');
  catalog = Array.isArray(result?.data) ? result.data : [];
  const status = document.querySelector('#catalog-status'); if (status) status.remove();
  renderMediaCards();
}

function renderMediaCards(filter = document.querySelector('[data-filter].active')?.dataset.filter || 'all') {
  const grid = document.querySelector('#media-grid'); if (!grid) return;
  const filtered = catalog.filter(item => (filter === 'all' || item.type === filter) && item.title.toLowerCase().includes(searchTerm.toLowerCase()));
  const count = document.querySelector('#catalog-count'); if (count) count.textContent = `${filtered.length} STORIES`;
  grid.innerHTML = filtered.length ? filtered.map((item, index) => {
    const detail = item.anime_detail?.episodes ? `${item.anime_detail.episodes} Episodes` : item.manga_detail?.volumes ? `${item.manga_detail.volumes} Volumes` : item.light_novel_detail?.chapters ? `${item.light_novel_detail.chapters} Chapters` : 'Explore story';
    return `<article class="media-card" style="--card-index:${index}"><div class="cover-wrap">${item.image_url ? `<img src="${escapeHtml(item.image_url)}" alt="Cover ${escapeHtml(item.title)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">` : ''}<div class="cover-placeholder" ${item.image_url ? 'style="display:none"' : ''}><span>${typeLabel(item.type).toUpperCase()}</span><strong>${escapeHtml(item.title.slice(0,1))}</strong><small>FLIPPLAY COLLECTION</small></div><span class="type-pill">${typeLabel(item.type)}</span></div><div class="media-info"><div class="media-meta"><span>${escapeHtml(String(item.release_year))}</span><span>✦ ${escapeHtml(detail)}</span></div><h3>${escapeHtml(item.title)}</h3><a class="text-link" href="${item.image_url ? escapeHtml(item.image_url) : '#'}" ${item.image_url ? 'target="_blank" rel="noreferrer"' : 'aria-disabled="true"'}>${item.image_url ? 'Lihat cover ↗' : 'Cover belum tersedia'}</a></div></article>`;
  }).join('') : `<div class="empty-state grid-empty"><span>✦</span><h3>Belum ada cerita di sini</h3><p>${searchTerm ? 'Coba kata kunci pencarian lain.' : 'Konten FlipPlay akan muncul di sini setelah ditambahkan creator.'}</p></div>`;
}

async function renderStudio() {
  if (!session.token()) { sessionStorage.setItem('flipplay_notice', 'Silakan login untuk membuka Creator Studio.'); location.replace('/login'); return; }
  if (!isCreator()) { sessionStorage.setItem('flipplay_notice', 'Akses Creator Studio hanya tersedia untuk role creator.'); location.replace('/login'); return; }
  app.innerHTML = shell(`<section class="studio-header"><div><span class="eyebrow">CREATOR WORKSPACE</span><h1>Creator <em>Studio.</em></h1><p>Kelola katalog FlipPlay dan hadirkan cerita baru.</p></div><div class="creator-badge"><span class="creator-dot"></span> CREATOR ACCESS</div></section><section class="studio-layout"><aside class="studio-aside"><div class="aside-icon">✦</div><span class="eyebrow">CONTENT MANAGEMENT</span><h3>Publish your next story.</h3><p>Lengkapi detail media dan unggah cover agar konten tampil di katalog utama.</p><div class="aside-note"><strong>Supported formats</strong><span>JPG · JPEG · PNG · WEBP</span><small>Maksimal ukuran file 10 MB.</small></div></aside><div class="studio-main"><div class="studio-card"><div class="studio-card-heading"><div><span class="eyebrow" id="form-eyebrow">NEW CONTENT</span><h2 id="form-title">Tambah media</h2></div><span class="step-number">01 / 02</span></div><form id="media-form" class="media-form" enctype="multipart/form-data"><div class="form-grid"><label class="span-two">Judul media<input name="title" placeholder="Contoh: Frieren: Beyond Journey's End" maxlength="255" required><small class="field-error" data-error="title"></small></label><label>Jenis media<select name="type" id="media-type"><option value="anime">Anime</option><option value="manga">Manga</option><option value="light_novel">Light Novel</option></select><small class="field-error" data-error="type"></small></label><label>Tahun rilis<input name="release_year" type="number" min="1900" max="2100" value="2026" required><small class="field-error" data-error="release_year"></small></label><label id="detail-label">Jumlah episode<input name="detail_value" type="number" min="1" placeholder="Contoh: 24" required><small class="field-error" data-error="anime_detail.episodes"></small><small class="field-error" data-error="manga_detail.volumes"></small><small class="field-error" data-error="light_novel_detail.chapters"></small></label><label class="upload-field">Cover image<div class="file-drop"><input type="file" name="image" id="cover-file" accept="image/jpeg,image/png,image/webp"><span class="upload-icon">↑</span><strong id="file-label">Pilih gambar cover</strong><small>JPG, PNG, WEBP · Maks. 10 MB</small></div><small class="field-error" data-error="image"></small></label></div><div id="studio-form-message"></div><div class="form-actions"><span class="form-hint">* Field wajib diisi</span><button class="btn btn-primary" type="submit" id="submit-media">Publikasikan media <span>→</span></button><button class="btn btn-ghost" type="button" id="cancel-edit" hidden>Batal edit</button></div></form></div>
    <div class="studio-list-card"><div class="studio-card-heading"><div><span class="eyebrow">YOUR LIBRARY</span><h2>Konten terdaftar</h2></div><span class="library-count" id="studio-count">0 ITEMS</span></div><div id="studio-status" class="loading-state"><span class="spinner"></span> Memuat konten...</div><div id="studio-list" class="studio-list"></div></div></div></section>`, 'studio');
  document.querySelector('#media-type')?.addEventListener('change', updateDetailField);
  document.querySelector('#cover-file')?.addEventListener('change', event => { document.querySelector('#file-label').textContent = event.target.files[0]?.name || 'Pilih gambar cover'; });
  document.querySelector('#media-form')?.addEventListener('submit', handleCreateMedia);
  document.querySelector('#cancel-edit')?.addEventListener('click', resetMediaForm);
  document.querySelector('#media-form')?.addEventListener('input', event => { const name = event.target.name; document.querySelectorAll(`[data-error="${name}"]`).forEach(el => el.textContent = ''); });
  try { await loadStudioMedia(); } catch (error) { const status = document.querySelector('#studio-status'); if (status) status.innerHTML = `<p class="inline-error">${escapeHtml(error.message)}</p>`; }
}

function updateDetailField() {
  const type = document.querySelector('#media-type').value;
  const label = document.querySelector('#detail-label');
  const config = { anime: ['Jumlah episode', 'Contoh: 24'], manga: ['Jumlah volume', 'Contoh: 12'], light_novel: ['Jumlah chapter', 'Contoh: 80'] }[type];
  label.childNodes[0].textContent = config[0];
  label.querySelector('input').placeholder = config[1];
  document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
}

async function handleCreateMedia(event) {
  event.preventDefault(); if (busy) return;
  const form = event.currentTarget; const button = document.querySelector('#submit-media');
  const formData = new FormData(form); const type = formData.get('type'); const detailValue = formData.get('detail_value');
  formData.delete('detail_value');
  formData.set(`${type === 'anime' ? 'anime_detail[episodes]' : type === 'manga' ? 'manga_detail[volumes]' : 'light_novel_detail[chapters]'}`, detailValue);
  const updating = editingMediaId !== null;
  if (updating) formData.set('_method', 'PATCH');
  busy = true; button.disabled = true; button.innerHTML = '<span class="spinner spinner-light"></span> Mengunggah...';
  document.querySelector('#studio-form-message').innerHTML = '';
  document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
  try {
    await apiFetch(updating ? `/creator/studio/media/${editingMediaId}` : '/creator/studio/media', { method: 'POST', body: formData });
    resetMediaForm();
    setNotice(updating ? 'Perubahan konten berhasil disimpan!' : 'Konten berhasil dipublikasikan!', 'success');
    await Promise.all([loadStudioMedia(), refreshCatalogSilently()]);
  } catch (error) {
    if (error.status === 422 && Object.keys(error.errors || {}).length) {
      Object.entries(error.errors).forEach(([field, messages]) => {
        const target = document.querySelector(`[data-error="${CSS.escape(field)}"]`);
        if (target) target.textContent = messages[0];
      });
      document.querySelector('#studio-form-message').innerHTML = '<p class="inline-error">Periksa kembali data yang kamu masukkan.</p>';
    } else document.querySelector('#studio-form-message').innerHTML = `<p class="inline-error">${escapeHtml(error.message)}</p>`;
  } finally { busy = false; if (button.isConnected) { button.disabled = false; button.innerHTML = editingMediaId !== null ? 'Simpan perubahan <span>→</span>' : 'Publikasikan media <span>→</span>'; } }
}

async function loadStudioMedia() {
  const result = await apiFetch('/creator/studio/media');
  const items = Array.isArray(result?.data) ? result.data : [];
  const status = document.querySelector('#studio-status'); if (status) status.remove();
  const count = document.querySelector('#studio-count'); if (count) count.textContent = `${items.length} ITEMS`;
  const list = document.querySelector('#studio-list'); if (!list) return;
  list.innerHTML = items.length ? items.map(item => `<div class="studio-item"><div class="studio-thumb">${item.image_url ? `<img src="${escapeHtml(item.image_url)}" alt="">` : `<span>${escapeHtml(item.title.slice(0,1))}</span>`}</div><div class="studio-item-info"><strong>${escapeHtml(item.title)}</strong><span>${typeLabel(item.type)} · ${escapeHtml(String(item.release_year))}</span></div><button class="btn btn-ghost btn-small" data-edit="${item.id}" type="button">Edit</button><button class="delete-button" data-delete="${item.id}" aria-label="Hapus ${escapeHtml(item.title)}" title="Hapus konten">×</button></div>`).join('') : '<div class="empty-library">Belum ada konten. Tambahkan media pertamamu melalui form di atas.</div>';
  list.querySelectorAll('[data-delete]').forEach(button => button.addEventListener('click', () => deleteMedia(button.dataset.delete)));
  list.querySelectorAll('[data-edit]').forEach(button => button.addEventListener('click', () => editMedia(items.find(item => String(item.id) === String(button.dataset.edit)))));
}

function detailFor(item) {
  return item?.anime_detail?.episodes ?? item?.animeDetail?.episodes ?? item?.manga_detail?.volumes ?? item?.mangaDetail?.volumes ?? item?.light_novel_detail?.chapters ?? item?.lightNovelDetail?.chapters ?? item?.detail?.episodes ?? item?.detail?.volumes ?? item?.detail?.chapters ?? '';
}

function editMedia(item) {
  if (!item) return;
  editingMediaId = item.id;
  const form = document.querySelector('#media-form');
  form.elements.title.value = item.title || '';
  form.elements.type.value = item.type || 'anime';
  form.elements.release_year.value = item.release_year || new Date().getFullYear();
  updateDetailField();
  form.elements.detail_value.value = detailFor(item);
  form.elements.image.value = '';
  document.querySelector('#file-label').textContent = item.image_url ? 'Pilih gambar baru (opsional)' : 'Pilih gambar cover';
  document.querySelector('#form-eyebrow').textContent = 'EDIT CONTENT';
  document.querySelector('#form-title').textContent = 'Ubah media';
  document.querySelector('#submit-media').innerHTML = 'Simpan perubahan <span>→</span>';
  document.querySelector('#cancel-edit').hidden = false;
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetMediaForm() {
  const form = document.querySelector('#media-form');
  if (!form) return;
  editingMediaId = null;
  form.reset();
  form.elements.release_year.value = new Date().getFullYear();
  document.querySelector('#file-label').textContent = 'Pilih gambar cover';
  document.querySelector('#form-eyebrow').textContent = 'NEW CONTENT';
  document.querySelector('#form-title').textContent = 'Tambah media';
  document.querySelector('#submit-media').innerHTML = 'Publikasikan media <span>→</span>';
  document.querySelector('#cancel-edit').hidden = true;
  document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
  document.querySelector('#studio-form-message').innerHTML = '';
}

async function deleteMedia(id) {
  const item = catalog.find(media => String(media.id) === String(id));
  if (!confirm(`Hapus konten "${item?.title || `#${id}`}"? Tindakan ini tidak dapat dibatalkan.`)) return;
  const button = document.querySelector(`[data-delete="${CSS.escape(String(id))}"]`);
  if (button) { button.disabled = true; button.textContent = '…'; }
  try {
    await apiFetch(`/creator/studio/media/${id}`, { method: 'DELETE' });
    setNotice('Konten berhasil dihapus.', 'success');
    await Promise.all([loadStudioMedia(), refreshCatalogSilently()]);
  } catch (error) {
    if (button?.isConnected) { button.disabled = false; button.textContent = '×'; }
    setNotice(error.message);
  }
}

async function refreshCatalogSilently() {
  const result = await apiFetch('/media'); catalog = Array.isArray(result?.data) ? result.data : [];
}

async function logout() {
  try { if (session.token()) await apiFetch('/auth/logout', { method: 'POST' }); }
  catch (error) { console.warn('Logout API:', error.message); }
  finally { session.clear(); sessionStorage.setItem('flipplay_notice', 'Kamu telah logout. Sampai jumpa kembali!'); location.href = '/login'; }
}

app.addEventListener('click', async event => {
  const link = event.target.closest('[data-link]');
  if (link) { event.preventDefault(); history.pushState({}, '', link.getAttribute('href')); notice = ''; render(); return; }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'logout') await logout();
  if (action === 'retry') { const status = document.querySelector('#catalog-status'); if (status) status.innerHTML = '<span class="spinner"></span> Mengambil katalog...'; try { await loadCatalog(); } catch (error) { if (status) status.textContent = error.message; } }
  if (action === 'dismiss') { notice = ''; render(); }
  if (event.target.closest('[data-scroll]')) { event.preventDefault(); document.querySelector('#catalog')?.scrollIntoView({ behavior: 'smooth' }); }
});
window.addEventListener('popstate', render);

render();
