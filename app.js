'use strict';
/* =========================================================
   iNOTE — aplikasi catatan bergaya Notion (Created by Ibad.Surachman)
   Semua data disimpan di localStorage browser.
   ========================================================= */

const KEY = 'catatan.notion.v1';
/* Versi aplikasi iNOTE. Naikkan setiap ada fitur baru / perbaikan
   (angka tengah = fitur baru, angka akhir = perbaikan kecil). */
const APP_VERSION = '1.8.0';
const APP_VERSION_DATE = '2 Desember 2026';
function cmpVersion(a, b) {
  const pa = String(a || '0').split('.').map(Number), pb = String(b || '0').split('.').map(Number);
  for (let i = 0; i < 3; i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d > 0 ? 1 : -1; }
  return 0;
}
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isMobile = () => innerWidth < 768;

function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    e.append(kid.nodeType ? kid : document.createTextNode(kid));
  }
  return e;
}

/* ---------------- Ikon ---------------- */
const S = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const I = {
  search: S('M9 15.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM13.7 13.7 17.5 17.5'),
  plus: S('M10 4v12M4 10h12'),
  trash: S('M3.5 5.5h13M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5l.7 10.6a1 1 0 0 0 1 .9h5.6a1 1 0 0 0 1-.9l.7-10.6M8.5 8.5v5.5M11.5 8.5v5.5'),
  doc: S('M11.5 2.75H6A1.25 1.25 0 0 0 4.75 4v12A1.25 1.25 0 0 0 6 17.25h8A1.25 1.25 0 0 0 15.25 16V6.5ZM11.5 2.75V6.5h3.75M7.5 10h5M7.5 13h5'),
  chev: S('M7.5 4.5 13 10l-5.5 5.5'),
  chevDown: S('M5 7.5l5 5 5-5'),
  dots: '<circle cx="4.5" cy="10" r="1.4"/><circle cx="10" cy="10" r="1.4"/><circle cx="15.5" cy="10" r="1.4"/>',
  drag: '<circle cx="7.5" cy="5" r="1.3"/><circle cx="12.5" cy="5" r="1.3"/><circle cx="7.5" cy="10" r="1.3"/><circle cx="12.5" cy="10" r="1.3"/><circle cx="7.5" cy="15" r="1.3"/><circle cx="12.5" cy="15" r="1.3"/>',
  star: S('M10 2.9l2.15 4.4 4.85.7-3.5 3.4.83 4.8L10 13.9l-4.33 2.3.83-4.8L3 8l4.85-.7Z'),
  starFill: '<path d="M10 2.9l2.15 4.4 4.85.7-3.5 3.4.83 4.8L10 13.9l-4.33 2.3.83-4.8L3 8l4.85-.7Z"/>',
  moon: S('M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z'),
  sun: S('M10 13.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM10 1.75v1.5M10 16.75v1.5M3.4 3.4l1.1 1.1M15.5 15.5l1.1 1.1M1.75 10h1.5M16.75 10h1.5M3.4 16.6l1.1-1.1M15.5 4.5l1.1-1.1'),
  monitor: S('M3 4h14v9.5H3ZM7 17h6M10 13.5V17'),
  dblLeft: S('M10 5 5 10l5 5M15 5l-5 5 5 5'),
  menu: S('M3.5 5.5h13M3.5 10h13M3.5 14.5h13'),
  image: S('M3.5 4.5h13v11h-13ZM3.5 13l4-4 3.5 3.5 2-2 3.5 3.5') + '<circle cx="13" cy="7.8" r="1.2"/>',
  smile: S('M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM7 11.5s1 1.75 3 1.75 3-1.75 3-1.75') + '<circle cx="7.5" cy="8" r="1"/><circle cx="12.5" cy="8" r="1"/>',
  copy: S('M7 7h9.5v9.5H7ZM13 7V3.5H3.5V13H7'),
  edit: S('M12.5 3.5l4 4L7 17H3v-4Z'),
  swap: S('M4 7h11l-3-3M16 13H5l3 3'),
  palette: S('M10 2.5a7.5 7.5 0 0 0 0 15c1 0 1.5-.7 1.5-1.5 0-.5-.3-.9-.3-1.4 0-.8.6-1.4 1.4-1.4h1.7a3.2 3.2 0 0 0 3.2-3.2C17.5 5.8 14.1 2.5 10 2.5Z') + '<circle cx="6.5" cy="9.5" r="1"/><circle cx="8.5" cy="6.3" r="1"/><circle cx="12" cy="6.3" r="1"/>',
  up: S('M10 16V4M5 9l5-5 5 5'),
  down: S('M10 4v12M5 11l5 5 5-5'),
  download: S('M10 3v10M5.5 8.5 10 13l4.5-4.5M3.5 16.5h13'),
  upload: S('M10 13V3M5.5 7.5 10 3l4.5 4.5M3.5 16.5h13'),
  restore: S('M3.5 10a6.5 6.5 0 1 0 2-4.7M3.5 3.5v3.5H7'),
  link: S('M8.5 11.5a3 3 0 0 0 4.2 0l2.8-2.8a3 3 0 0 0-4.2-4.2l-.8.8M11.5 8.5a3 3 0 0 0-4.2 0l-2.8 2.8a3 3 0 0 0 4.2 4.2l.8-.8'),
  check: S('M4.5 10.5l3.5 3.5 7.5-8'),
  lock: S('M5 9h10v8H5ZM7 9V6.5a3 3 0 0 1 6 0V9'),
  unlock: S('M5 9h10v8H5ZM7 9V6.5a3 3 0 0 1 5.8-1.1'),
  template: S('M3.5 3.5h13v4h-13ZM3.5 10h5.5v6.5H3.5ZM11.5 10h5v6.5h-5Z'),
  newpage: S('M12.5 3.5l4 4L8 16H4v-4ZM3.5 18h13'),
  cloud: S('M6 15.5h8.5a3.5 3.5 0 0 0 .3-7A5 5 0 0 0 5.1 9.6 3 3 0 0 0 6 15.5Z'),
  external: S('M11 3.5h5.5V9M16.5 3.5 9 11M14 12v4.5H3.5V6H8'),
};
const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">${I[n] || ''}</svg>`;

/* ---------------- Konstanta ---------------- */
const TEXT_TYPES = new Set(['text', 'h1', 'h2', 'h3', 'bullet', 'number', 'todo', 'toggle', 'quote', 'callout', 'code']);
const LIST_TYPES = new Set(['bullet', 'number', 'todo', 'toggle', 'quote', 'callout', 'h1', 'h2', 'h3']);
const CONT_TYPES = new Set(['bullet', 'number', 'todo']);
const PT = (() => { const d = document.createElement('div'); try { d.contentEditable = 'plaintext-only'; } catch (e) { return false; } return d.contentEditable === 'plaintext-only'; })();

const COLORS = [['default', 'Default'], ['gray', 'Abu-abu'], ['brown', 'Cokelat'], ['orange', 'Oranye'], ['yellow', 'Kuning'], ['green', 'Hijau'], ['blue', 'Biru'], ['purple', 'Ungu'], ['pink', 'Merah muda'], ['red', 'Merah']];

const COVERS = [
  'linear-gradient(135deg,#f6d365,#fda085)', 'linear-gradient(135deg,#a1c4fd,#c2e9fb)',
  'linear-gradient(135deg,#84fab0,#8fd3f4)', 'linear-gradient(135deg,#fbc2eb,#a6c1ee)',
  'linear-gradient(135deg,#ff9a9e,#fecfef)', 'linear-gradient(135deg,#667eea,#764ba2)',
  'linear-gradient(135deg,#43e97b,#38f9d7)', 'linear-gradient(135deg,#fa709a,#fee140)',
  'linear-gradient(135deg,#30cfd0,#330867)', 'linear-gradient(120deg,#e0c3fc,#8ec5fc)',
  'linear-gradient(160deg,#0f2027,#2c5364)', 'linear-gradient(135deg,#ffecd2,#fcb69f)',
  '#e8d5b7', '#d3e5ef', '#e9e5e3', '#2f3437',
];

const SLASH = [
  { g: 'Blok dasar', type: 'text', name: 'Teks', desc: 'Mulai menulis dengan teks biasa.', kw: 'text teks paragraf biasa', ico: 'Aa' },
  { type: 'h1', name: 'Judul 1', desc: 'Judul bagian berukuran besar.', kw: 'heading h1 judul besar', ico: 'H1' },
  { type: 'h2', name: 'Judul 2', desc: 'Judul bagian berukuran sedang.', kw: 'heading h2 judul sedang', ico: 'H2' },
  { type: 'h3', name: 'Judul 3', desc: 'Judul bagian berukuran kecil.', kw: 'heading h3 judul kecil', ico: 'H3' },
  { type: 'bullet', name: 'Daftar berpoin', desc: 'Buat daftar berpoin sederhana.', kw: 'bullet list ul poin daftar', ico: '•' },
  { type: 'number', name: 'Daftar bernomor', desc: 'Buat daftar dengan penomoran.', kw: 'numbered list ol nomor angka daftar', ico: '1.' },
  { type: 'todo', name: 'Daftar tugas', desc: 'Lacak tugas dengan kotak centang.', kw: 'todo to-do checkbox tugas centang', ico: '☑' },
  { type: 'toggle', name: 'Daftar toggle', desc: 'Sembunyikan atau tampilkan isi.', kw: 'toggle collapse lipat', ico: '▸' },
  { type: 'page', name: 'Halaman', desc: 'Sematkan sub-halaman di sini.', kw: 'page halaman sub subpage', ico: '📄' },
  { type: 'callout', name: 'Callout', desc: 'Buat tulisan yang menonjol.', kw: 'callout info catatan sorot', ico: '💡' },
  { type: 'quote', name: 'Kutipan', desc: 'Tulis sebuah kutipan.', kw: 'quote kutipan', ico: '❝' },
  { type: 'divider', name: 'Pembatas', desc: 'Pisahkan blok secara visual.', kw: 'divider garis hr pembatas', ico: '—' },
  { g: 'Media', type: 'image', name: 'Gambar', desc: 'Unggah atau sematkan dengan tautan.', kw: 'image gambar foto picture', ico: '🖼️' },
  { type: 'bookmark', name: 'Bookmark', desc: 'Simpan tautan sebagai kartu pratinjau.', kw: 'bookmark tautan link url web', ico: '🔖' },
  { type: 'embed', name: 'Sematkan', desc: 'Tampilkan YouTube, Instagram, Spotify, dll.', kw: 'embed sematkan video youtube instagram tiktok spotify', ico: '▶' },
  { type: 'code', name: 'Kode', desc: 'Tulis potongan kode.', kw: 'code kode program snippet', ico: '&lt;/&gt;' },
  { g: 'Database', type: 'table', name: 'Tabel', desc: 'Tambahkan tabel sederhana.', kw: 'table tabel grid', ico: '▦' },
  { type: 'board', name: 'Papan Kanban', desc: 'Kelola tugas dalam kolom status.', kw: 'board kanban papan status', ico: '▥' },
  { type: 'vault', name: 'Password', desc: 'Simpan akun, username & kata sandi.', kw: 'password kata sandi akun login vault', ico: '🔑' },
];
{ let g; SLASH.forEach(s => { if (s.g) g = s.g; s.group = g; }); }

const TURN = [['text', 'Teks', 'Aa'], ['h1', 'Judul 1', 'H1'], ['h2', 'Judul 2', 'H2'], ['h3', 'Judul 3', 'H3'], ['bullet', 'Daftar berpoin', '•'], ['number', 'Daftar bernomor', '1.'], ['todo', 'Daftar tugas', '☑'], ['toggle', 'Daftar toggle', '▸'], ['quote', 'Kutipan', '❝'], ['callout', 'Callout', '💡'], ['code', 'Kode', '&lt;/&gt;']];
const TURN_KEYS = { 0: 'text', 1: 'h1', 2: 'h2', 3: 'h3', 4: 'todo', 5: 'bullet', 6: 'number', 7: 'toggle', 8: 'code' };
const LANGS = ['Teks biasa', 'JavaScript', 'TypeScript', 'Python', 'HTML', 'CSS', 'JSON', 'SQL', 'Bash', 'PHP', 'Java', 'C', 'C++', 'Go', 'Markdown'];

const EMOJI = {
  'Orang & Wajah': '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 😉 😊 😇 🥰 😍 🤩 😘 😋 😜 🤪 😎 🤓 🧐 🤔 🤗 🤭 😴 😌 😮 😱 😡 🥳 😭 🙄 😬 🤯 🥶 👋 👍 👎 👏 🙌 🙏 💪 ✌️ 🤝 👀 🧠 👶 🧑‍💻 🧑‍🎨 🧑‍🏫 🧑‍🍳',
  'Alam': '🐶 🐱 🐭 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦉 🦋 🐝 🐢 🐍 🐙 🐬 🐳 🌵 🌲 🌳 🌴 🌱 🌿 🍀 🍁 🍂 🌸 🌺 🌻 🌹 🌷 🌙 ⭐ 🌟 ☀️ ⛅ 🌈 ❄️ 🔥 💧 🌊',
  'Makanan': '🍎 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥥 🥑 🍅 🌶️ 🌽 🥕 🍞 🧀 🍳 🍔 🍟 🍕 🌭 🍜 🍝 🍣 🍱 🍛 🍚 🍙 🍢 🍡 🍦 🍰 🎂 🍩 🍪 🍫 🍬 ☕ 🍵 🧋 🥤 🍹',
  'Aktivitas': '⚽ 🏀 🏈 ⚾ 🎾 🏐 🏓 🏸 🥊 🏆 🥇 🎯 🎮 🎲 🧩 🎨 🎭 🎬 🎤 🎧 🎼 🎹 🥁 🎸 🎻 🏃 🚴 🏊 🧘 🏕️',
  'Perjalanan': '🚗 🚕 🚌 🚓 🚑 🚒 🚲 🛵 🏍️ ✈️ 🚀 🛸 🚢 ⛵ 🚂 🗺️ 🧭 🏔️ 🏖️ 🏝️ 🏠 🏡 🏢 🏫 🏥 🏦 🕌 ⛪ 🗼 🗽 🌉 🌃',
  'Objek': '💡 📱 💻 ⌨️ 🖥️ 🖨️ 📷 🎥 📺 📻 ⏰ ⌛ 📡 🔋 🔌 💰 💳 💎 🔧 🔨 ⚙️ 🧰 🔑 🔒 🔓 🚪 🛏️ 🎁 🎈 📦 ✉️ 📨 📝 📄 📃 📑 📊 📈 📉 📅 📆 🗓️ 📌 📍 📎 ✂️ 🖊️ ✏️ 📏 📐 📕 📗 📘 📙 📚 📓 📔 📒 🔖 🏷️ 🔍 🧪 🧬 💊 🩺',
  'Simbol': '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 ❣️ 💯 ✅ ☑️ ✔️ ❌ ❎ ⭕ ❗ ❓ ⚠️ 🚫 ♻️ 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪ 🟥 🟧 🟨 🟩 🟦 🟪 ⬛ ⬜ 🔶 🔷 ▶️ ⏸️ ⏹️ 🔁 ➕ ➖ ✖️ ➗ 💲 ©️ ®️ ™️ 🔔 🎵 💬 💭 🗯️ ✨ 🎉 🎊',
};
const ALL_EMOJI = Object.values(EMOJI).join(' ').split(/\s+/).filter(Boolean);
const randomEmoji = () => ALL_EMOJI[Math.floor(Math.random() * ALL_EMOJI.length)];

/* ---------------- Data ---------------- */
let db;

function newBlock(type = 'text', html = '') {
  const b = { id: uid(), type, html };
  switch (type) {
    case 'todo': b.checked = false; break;
    case 'toggle': b.open = true; b.body = ''; break;
    case 'callout': b.icon = '💡'; break;
    case 'code': b.lang = 'Teks biasa'; break;
    case 'image': b.url = ''; b.caption = ''; break;
    case 'table': b.rows = [['', '', ''], ['', '', ''], ['', '', '']]; b.header = true; break;
    case 'vault': b.items = []; break;
    case 'bookmark': case 'embed': b.url = ''; break;
    case 'board': b.columns = [
      { id: uid(), name: 'Belum dimulai', color: 'gray', cards: [] },
      { id: uid(), name: 'Sedang berjalan', color: 'blue', cards: [] },
      { id: uid(), name: 'Selesai', color: 'green', cards: [] },
    ]; break;
  }
  return b;
}
const B = (type, html, extra) => Object.assign(newBlock(type, html ?? ''), extra || {});

function newPageObj(o = {}) {
  const now = Date.now();
  return Object.assign({
    id: uid(), title: '', icon: '', cover: '', parentId: null, children: [], blocks: [newBlock('text')],
    favorite: false, deletedAt: null, createdAt: now, updatedAt: now, full: true /* halaman baru selalu lebar penuh */, small: false, font: 'sans', locked: false,
  }, o);
}

const today = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

const TEMPLATES = [
  {
    key: 'todo', icon: '✅', title: 'Daftar Tugas', label: 'Daftar tugas',
    blocks: () => [
      B('callout', 'Centang tugas yang sudah selesai. Ketik <code>[]</code> lalu spasi untuk menambah tugas baru.', { icon: '📌' }),
      B('h2', 'Hari ini'), B('todo', 'Balas email penting'), B('todo', 'Rapat tim jam 10.00'), B('todo', 'Selesaikan laporan mingguan', { checked: true }),
      B('h2', 'Minggu ini'), B('todo', 'Rencanakan proyek berikutnya'), B('todo', 'Olahraga 3x seminggu'), B('text'),
    ],
  },
  {
    key: 'meeting', icon: '🗓️', title: 'Catatan Rapat', label: 'Catatan rapat',
    blocks: () => [
      B('callout', `<b>Tanggal:</b> ${today()}<br><b>Peserta:</b> `, { icon: '📅' }),
      B('h2', 'Agenda'), B('number', 'Pembukaan'), B('number', 'Pembahasan utama'), B('number', 'Tanya jawab'),
      B('h2', 'Catatan'), B('bullet'), B('h2', 'Tindak lanjut'), B('todo'), B('text'),
    ],
  },
  {
    key: 'journal', icon: '📔', title: 'Jurnal Harian', label: 'Jurnal harian',
    blocks: () => [
      B('quote', 'Hari ini adalah kesempatan baru.'), B('h3', '🌤️ Bagaimana perasaanku hari ini?'), B('text'),
      B('h3', '🙏 Tiga hal yang kusyukuri'), B('number'), B('number'), B('number'),
      B('h3', '🎯 Fokus hari ini'), B('todo'), B('divider'), B('toggle', 'Refleksi malam'), B('text'),
    ],
  },
  {
    key: 'project', icon: '📋', title: 'Papan Proyek', label: 'Papan proyek (Kanban)',
    blocks: () => {
      const b = B('board');
      b.columns[0].cards = [{ id: uid(), text: 'Riset kebutuhan pengguna' }, { id: uid(), text: 'Buat desain awal' }];
      b.columns[1].cards = [{ id: uid(), text: 'Kembangkan fitur utama' }];
      b.columns[2].cards = [{ id: uid(), text: 'Siapkan ruang kerja' }];
      return [B('text', 'Seret kartu antar kolom untuk mengubah statusnya. Klik kartu untuk mengedit.'), b, B('text')];
    },
  },
  {
    key: 'reading', icon: '📚', title: 'Daftar Bacaan', label: 'Daftar bacaan (tabel)',
    blocks: () => {
      const t = B('table');
      t.rows = [['Judul', 'Penulis', 'Status'], ['Laskar Pelangi', 'Andrea Hirata', 'Selesai'], ['Bumi Manusia', 'Pramoedya A. Toer', 'Sedang dibaca'], ['', '', '']];
      return [B('text', 'Catat buku yang ingin dan sudah kamu baca.'), t, B('text')];
    },
  },
  {
    key: 'buku', icon: '📓', title: 'Buku', label: 'Buku (kertas bergaris)',
    props: { lined: true },
    blocks: () => [B('text')],
  },
  {
    key: 'password', icon: '🔑', title: 'Password', label: 'Password (simpan akun & kata sandi)',
    blocks: () => {
      const v = B('vault');
      v.items = [{ id: uid(), name: 'Contoh Akun', username: 'nama@email.com', password: genPassword(14), url: 'https://example.com', category: 'Lainnya', notes: 'Ini contoh. Hapus atau ubah sesuka hati.', updatedAt: Date.now() }];
      return [
        B('callout', 'Klik sebuah baris untuk melihat detail akun. Kunci halaman ini dengan kata sandi lewat menu <b>⋯</b> (kanan atas) agar isinya terenkripsi.', { icon: '🔐' }),
        v, B('text'),
      ];
    },
    after: p => { if (!p.secure && db.current === p.id && hasCrypto()) askSetPassword(p, $('#pageMenuBtn').getBoundingClientRect()); },
  },
];

function seed() {
  db = { pages: {}, root: [], current: null, theme: 'system', sidebarW: 248, sidebarOpen: true, expanded: {}, workspace: 'Ruang Kerja Saya', version: 1, tombstones: {}, pristine: true };
  const w = addPage(null, { title: 'Memulai', icon: '👋', cover: COVERS[0] });
  w.blocks = [
    B('callout', 'Selamat datang di <b>iNOTE</b>! Aplikasi ini bekerja seperti Notion — semua yang kamu lihat di sini adalah <i>blok</i> yang bisa diedit, dipindah, dan diubah.', { icon: '👋' }),
    B('h2', 'Dasar-dasar'),
    B('todo', 'Klik di mana saja lalu mulai mengetik'),
    B('todo', 'Ketik <code>/</code> untuk melihat semua jenis blok'),
    B('todo', 'Sorot teks untuk menebalkan, memiringkan, memberi <span class="c-red">warna</span>, atau menambahkan tautan'),
    B('todo', 'Arahkan kursor ke blok lalu klik <b>⋮⋮</b> untuk menghapus, mengubah, atau seret untuk memindahkan'),
    B('todo', 'Tekan <b>Tab</b> untuk membuat indentasi, <b>Shift+Tab</b> untuk mengembalikan'),
    B('todo', 'Klik <b>+</b> di sebelah halaman pada sidebar untuk membuat sub-halaman'),
    B('h2', 'Pintasan Markdown'),
    B('toggle', 'Lihat semua pintasan', { open: false, body: '<code>#</code> + spasi → Judul 1<br><code>##</code> → Judul 2<br><code>###</code> → Judul 3<br><code>-</code> → Daftar berpoin<br><code>1.</code> → Daftar bernomor<br><code>[]</code> → Kotak centang<br><code>&gt;</code> → Toggle<br><code>"</code> → Kutipan<br><code>---</code> → Pembatas<br><code>```</code> → Kode' }),
    B('h2', 'Pintasan keyboard'),
    B('bullet', '<b>Ctrl + K</b> — cari halaman'),
    B('bullet', '<b>Ctrl + \\</b> — buka/tutup sidebar'),
    B('bullet', '<b>Ctrl + Shift + L</b> — mode gelap/terang'),
    B('bullet', '<b>Ctrl + Alt + N</b> — halaman baru'),
    B('bullet', '<b>Ctrl + Shift + ↑/↓</b> — pindahkan blok'),
    B('bullet', '<b>Ctrl + D</b> — duplikat blok'),
    B('bullet', '<b>Ctrl + S</b> — simpan & sinkronkan ke Google Drive sekarang'),
    B('quote', 'Semua catatan tersimpan otomatis di browser ini. Gunakan menu ruang kerja (kiri atas) untuk membuat cadangan.'),
    B('divider'),
    B('text', 'Coba buka sub-halaman di bawah ini:'),
  ];
  const sub = addPage(w.id, { title: 'Contoh sub-halaman', icon: '📄' });
  sub.blocks = [B('text', 'Ini adalah sub-halaman. Halaman bisa disusun bertingkat tanpa batas, seperti di Notion.'), B('text')];
  w.blocks.push(B('text'));
  for (const key of ['todo', 'project', 'reading']) {
    const t = TEMPLATES.find(x => x.key === key);
    const p = addPage(null, { title: t.title, icon: t.icon });
    p.blocks = t.blocks();
  }
  db.current = w.id;
  return db;
}

function migrate(d) {
  d.expanded ||= {}; d.root ||= []; d.tombstones ||= {}; d.theme ||= 'system'; d.sidebarW ||= 248; d.workspace ||= 'Ruang Kerja Saya';
  if (d.sidebarOpen === undefined) d.sidebarOpen = true;
  for (const p of Object.values(d.pages)) {
    p.children ||= [];
    if (p.secure) hideBlocks(p, []);
    else { p.blocks ||= []; if (!p.blocks.length) p.blocks.push(newBlock()); }
    p.font ||= 'sans';
    delete p.pageColor; // dulu per halaman, sekarang satu pengaturan untuk semua halaman
  }
  d.root = d.root.filter(id => d.pages[id]);
  return d;
}

/* Pelacakan perubahan: setiap halaman mendapat cap waktu `mt` saat isinya berubah,
   supaya data dari beberapa perangkat bisa digabung per halaman saat sinkronisasi. */
let snap = new Map(), metaSnap = '';
const metaStr = () => JSON.stringify([db.workspace, db.root]);
function pageStr(p) { const { mt, ...rest } = p; return JSON.stringify(rest); }
function initSnap() { snap = new Map(Object.values(db.pages).map(p => [p.id, pageStr(p)])); metaSnap = metaStr(); }
function stampChanges() {
  const now = Date.now(); let changed = false;
  resealChanged();
  for (const p of Object.values(db.pages)) {
    const s = pageStr(p);
    if (snap.get(p.id) !== s) { p.mt = now; snap.set(p.id, s); changed = true; }
  }
  for (const id of [...snap.keys()]) if (!db.pages[id]) { snap.delete(id); changed = true; }
  const m = metaStr();
  if (m !== metaSnap) { db.metaMt = now; metaSnap = m; changed = true; }
  if (changed) { db.pristine = false; db.syncDirty = true; }
  return changed;
}

let saveT;
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 250); }
function saveNow() {
  clearTimeout(saveT);
  const changed = stampChanges();
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (err) { toast('Penyimpanan browser penuh. Hapus beberapa gambar besar atau ekspor cadangan.'); }
  if (changed && typeof scheduleSync === 'function') scheduleSync();
}
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.pages) return migrate(d); } catch (e) { }
  return null;
}
addEventListener('beforeunload', saveNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });

/* ---------------- Helper data ---------------- */
const cur = () => db.pages[db.current];
const getBlock = id => cur()?.blocks.find(b => b.id === id);
const idxOf = id => cur().blocks.findIndex(b => b.id === id);
const pTitle = p => (p && p.title) || 'Tanpa Judul';
const iconHtml = (p, cls = '') => p && p.icon ? `<span class="emo ${cls}">${esc(p.icon)}</span>` : icon('doc', cls);
function alive(id) {
  let p = db.pages[id]; if (!p) return false;
  while (p) { if (p.deletedAt) return false; p = p.parentId ? db.pages[p.parentId] : null; }
  return true;
}
const childrenOf = id => (id ? db.pages[id].children : db.root).filter(c => db.pages[c] && !db.pages[c].deletedAt);
function ancestors(id) { const a = []; let p = db.pages[id]; while (p && p.parentId) { p = db.pages[p.parentId]; if (p) a.unshift(p); } return a; }
function tmp(html) { const d = document.createElement('div'); d.innerHTML = html || ''; return d; }
function htmlToText(html) { return tmp(String(html || '').replace(/<br\s*\/?>/gi, '\n')).textContent; }
function tidy(html) { const d = tmp(html); return d.textContent.length || d.querySelector('img') ? html : ''; }
const textOf = b => b.type === 'code' ? (b.html || '') : tmp(b.html).textContent;
function ensureBlock(p) { if (!p.blocks.length) p.blocks.push(newBlock()); }
function touch() { const p = cur(); if (p) p.updatedAt = Date.now(); save(); updateEdited(); scheduleHist(); }

/* ---------------- Undo / Redo (Ctrl+Z, Ctrl+Y / Ctrl+Shift+Z) ----------------
   Riwayat per halaman berisi potret judul + semua blok. Ketikan beruntun digabung
   menjadi satu langkah. Teks blok yang tidak berubah dipakai bersama antar-potret
   supaya hemat memori. Riwayat hanya ada di memori (hilang saat aplikasi ditutup). */
const hist = {};
let histT = null, histFirst = 0, histMute = false;
function caretInfo() {
  const a = document.activeElement;
  if (!a || !a.closest) return null;
  if (a.classList.contains('page-title')) return { title: true, off: caretOffset(a) };
  const bEl = a.closest('#editor .block');
  if (bEl && a.matches('[data-field]')) return { id: bEl.dataset.id, field: a.dataset.field, r: a.dataset.r, c: a.dataset.c, off: caretOffset(a) };
  return null;
}
function snapPage(p) { return { title: p.title || '', blocks: p.blocks.map(b => JSON.stringify(b)), caret: caretInfo() }; }
const sameSnap = (a, b) => a.title === b.title && a.blocks.length === b.blocks.length && a.blocks.every((x, i) => x === b.blocks[i]);
function histRecord() {
  clearTimeout(histT); histT = null;
  const p = cur(); if (!p || histMute || isSealed(p)) return;
  const s = snapPage(p), h = hist[p.id];
  if (!h) { hist[p.id] = { stack: [s], idx: 0 }; return; }
  const top = h.stack[h.idx];
  if (sameSnap(top, s)) { if (s.caret) top.caret = s.caret; return; }
  const reuse = new Map(top.blocks.map(x => [x, x]));
  s.blocks = s.blocks.map(x => reuse.get(x) || x);
  h.stack.length = h.idx + 1;
  h.stack.push(s);
  if (h.stack.length > 200) h.stack.shift();
  h.idx = h.stack.length - 1;
}
function scheduleHist() {
  if (histMute) return;
  const now = Date.now();
  if (!histT) histFirst = now;
  clearTimeout(histT);
  // Ketikan panjang tetap dipecah tiap ±2 detik agar undo tidak menghapus terlalu banyak sekaligus.
  if (now - histFirst > 2000) { histRecord(); histFirst = now; return; }
  histT = setTimeout(histRecord, 450);
}
function ensureHist(p) { if (p && !hist[p.id] && !isSealed(p)) hist[p.id] = { stack: [snapPage(p)], idx: 0 }; }
function undoRedo(redo) {
  const p = cur(); if (!p || isSealed(p) || p.locked) return;
  histRecord(); // simpan perubahan yang belum tercatat
  const h = hist[p.id]; if (!h) return;
  const ni = h.idx + (redo ? 1 : -1);
  if (ni < 0 || ni >= h.stack.length) { toast(redo ? 'Tidak ada yang bisa diulang' : 'Tidak ada yang bisa dibatalkan'); return; }
  const from = h.stack[h.idx], target = h.stack[ni];
  h.idx = ni;
  histMute = true;
  closeSlash(); hideToolbar(); clearBlockSel();
  p.title = target.title;
  p.blocks = target.blocks.map(x => JSON.parse(x));
  p.updatedAt = Date.now();
  save(); updateEdited();
  const t = $('.page-title'); if (t && t.textContent !== p.title) t.textContent = p.title;
  refreshTitles(p);
  renderBlocks();
  histMute = false;
  // Kembalikan kursor ke tempat perubahan terjadi.
  const c = redo ? target.caret : from.caret;
  if (!c) { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); return; }
  if (c.title) { focusTitle(Math.min(c.off, p.title.length)); return; }
  let el = $(`#editor .block[data-id="${c.id}"] [data-field="${c.field}"]` + (c.field === 'cell' ? `[data-r="${c.r}"][data-c="${c.c}"]` : ''));
  if (!el) el = fieldOf(c.id);
  if (el) setCaret(el, Math.min(c.off, el.textContent.length));
}
function ago(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'baru saja';
  if (s < 3600) return Math.floor(s / 60) + ' menit lalu';
  if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
  if (s < 86400 * 7) return Math.floor(s / 86400) + ' hari lalu';
  return new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
const fmtDate = ts => new Date(ts).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
function pageText(p) {
  const out = [];
  for (const b of p.blocks) {
    if (TEXT_TYPES.has(b.type)) out.push(b.type === 'code' ? b.html : htmlToText(b.html));
    if (b.body) out.push(htmlToText(b.body));
    if (b.caption) out.push(htmlToText(b.caption));
    if (b.rows) b.rows.forEach(r => r.forEach(c => out.push(htmlToText(c))));
    if (b.columns) b.columns.forEach(c => { out.push(c.name); c.cards.forEach(cd => out.push(cd.text)); });
    if (b.items) b.items.forEach(it => out.push(it.name, it.username, it.url)); // kata sandi tidak ikut dicari
    if ((b.type === 'bookmark' || b.type === 'embed') && b.url) out.push(b.meta ? b.meta.title : '', b.url);
  }
  return out.filter(Boolean).join(' ').replace(/\s+/g, ' ');
}
const wordCount = p => (pTitle(p) + ' ' + pageText(p)).split(/\s+/).filter(Boolean).length;
const colorCls = c => !c || c === 'default' ? '' : c.endsWith('_bg') ? ' bg-' + c.slice(0, -3) : ' c-' + c;
const coverCss = c => c.startsWith('img:') ? `url("${c.slice(4).replace(/"/g, '%22')}") center / cover no-repeat` : c;

/* ---------------- Operasi halaman ---------------- */
function addPage(parentId = null, props = {}, link = true) {
  const p = newPageObj({ ...props, parentId });
  db.pages[p.id] = p;
  if (parentId && db.pages[parentId]) {
    const par = db.pages[parentId];
    par.children.push(p.id);
    db.expanded['t' + parentId] = true;
    if (link) insertLinkBlock(par, p.id);
  } else { p.parentId = null; db.root.push(p.id); }
  save();
  return p;
}
function insertLinkBlock(par, id) {
  const lb = B('page', '', { pageId: id });
  const bl = par.blocks, last = bl[bl.length - 1];
  if (last && last.type === 'text' && !tidy(last.html)) bl.splice(bl.length - 1, 0, lb); else bl.push(lb);
}
function removeLinkBlocks(parentId, id) {
  const par = db.pages[parentId]; if (!par) return;
  par.blocks = par.blocks.filter(b => !(b.type === 'page' && b.pageId === id)); ensureBlock(par);
}
function detach(id) {
  const p = db.pages[id];
  const list = p.parentId && db.pages[p.parentId] ? db.pages[p.parentId].children : db.root;
  const i = list.indexOf(id); if (i >= 0) list.splice(i, 1);
}
function trashPage(id) {
  const p = db.pages[id]; if (!p) return;
  detach(id); p.deletedAt = Date.now();
  if (p.parentId) removeLinkBlocks(p.parentId, id);
  if (!alive(db.current)) {
    const back = p.parentId && alive(p.parentId) ? p.parentId : childrenOf(null)[0];
    db.current = back || null;
    if (back) location.hash = back;
  }
  save(); renderAll();
  toast(`"${pTitle(p)}" dipindahkan ke Sampah`, 'Batalkan', () => restorePage(id));
}
function restorePage(id) {
  const p = db.pages[id]; if (!p) return;
  p.deletedAt = null;
  if (p.parentId && alive(p.parentId)) { db.pages[p.parentId].children.push(id); insertLinkBlock(db.pages[p.parentId], id); }
  else { p.parentId = null; db.root.push(id); }
  if (!db.current) db.current = id;
  save(); renderAll();
}
function deleteForever(id) {
  const kill = pid => { const p = db.pages[pid]; if (!p) return; p.children.forEach(kill); delete db.pages[pid]; db.tombstones[pid] = Date.now(); delete db.expanded['t' + pid]; delete db.expanded['f' + pid]; };
  const p = db.pages[id];
  if (p && !p.deletedAt) detach(id);
  kill(id); save(); renderAll();
}
function duplicatePage(id, parentId, top = true) {
  const src = db.pages[id];
  const copy = JSON.parse(JSON.stringify(src));
  Object.assign(copy, { id: uid(), title: top ? pTitle(src) + ' (salinan)' : src.title, children: [], favorite: false, createdAt: Date.now(), updatedAt: Date.now(), parentId: parentId || null, deletedAt: null });
  // Halaman berkata sandi diduplikat dalam keadaan terkunci (kata sandi sama).
  if (src.secure) hideBlocks(copy, []); else copy.blocks.forEach(b => { b.id = uid(); });
  db.pages[copy.id] = copy;
  const map = {};
  for (const cid of src.children) {
    if (!db.pages[cid] || db.pages[cid].deletedAt) continue;
    const c = duplicatePage(cid, copy.id, false);
    copy.children.push(c.id); map[cid] = c.id;
  }
  if (src.secure) return copy;
  copy.blocks = copy.blocks.filter(b => b.type !== 'page' || map[b.pageId]).map(b => b.type === 'page' ? { ...b, pageId: map[b.pageId] } : b);
  ensureBlock(copy);
  return copy;
}
function duplicateAndInsert(id) {
  const src = db.pages[id];
  const c = duplicatePage(id, src.parentId);
  const list = src.parentId ? db.pages[src.parentId].children : db.root;
  list.splice(list.indexOf(id) + 1, 0, c.id);
  if (src.parentId) insertLinkBlock(db.pages[src.parentId], c.id);
  save(); go(c.id);
  toast('Halaman diduplikat');
}
function isDesc(a, b) { let p = db.pages[b]; while (p) { if (p.id === a) return true; p = p.parentId ? db.pages[p.parentId] : null; } return false; }
function movePage(id, targetId, pos) {
  if (id === targetId || isDesc(id, targetId)) return;
  const p = db.pages[id], oldParent = p.parentId || null;
  detach(id);
  let newParent, list, index;
  if (pos === 'inside') { newParent = targetId; list = db.pages[targetId].children; index = list.length; db.expanded['t' + targetId] = true; }
  else {
    const t = db.pages[targetId]; newParent = t.parentId || null;
    list = newParent ? db.pages[newParent].children : db.root;
    index = list.indexOf(targetId) + (pos === 'after' ? 1 : 0);
  }
  list.splice(index, 0, id); p.parentId = newParent;
  if (oldParent !== newParent) {
    if (oldParent) removeLinkBlocks(oldParent, id);
    if (newParent) insertLinkBlock(db.pages[newParent], id);
  }
  save(); renderAll();
}
function newRootPage() { const p = addPage(null); go(p.id); focusTitle(); }
function applyTemplate(p, t) {
  if (!p.title) p.title = t.title;
  if (!p.icon) p.icon = t.icon;
  if (t.props) Object.assign(p, t.props);
  const links = p.blocks.filter(b => b.type === 'page');
  p.blocks = [...t.blocks(), ...links];
  touch(); renderAll();
  if (t.after) setTimeout(() => t.after(p), 350);
}

/* ---------------- Navigasi ---------------- */
function go(id) {
  if (!db.pages[id]) return;
  closeSlash(); closePops();
  if (histT) histRecord(); // simpan langkah undo terakhir halaman lama
  // Halaman berkata sandi otomatis terkunci lagi saat ditinggalkan.
  if (db.current && db.current !== id && vault[db.current]) lockPage(db.current, true);
  db.current = id; save();
  if (location.hash.slice(1) !== id) location.hash = id;
  renderAll();
  $('#scroller').scrollTop = 0;
  if (isMobile()) setSidebar(false);
}
addEventListener('hashchange', () => {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id && id !== db.current && db.pages[id] && alive(id)) go(id);
});

/* ---------------- Tema ---------------- */
function applyTheme() {
  const t = db.theme === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : db.theme;
  document.documentElement.dataset.theme = t;
  $('#themeBtn').innerHTML = icon(t === 'dark' ? 'sun' : 'moon') + `<span>${t === 'dark' ? 'Mode terang' : 'Mode gelap'}</span><kbd>Ctrl⇧L</kbd>`;
}
function setTheme(t) { db.theme = t; save(); applyTheme(); }
/* Warna halaman berlaku untuk SEMUA halaman (seperti mode gelap/terang): '' = Kuning, 'light' = Terang, 'dark' = Gelap. */
function setPageColor(k) {
  if (k) db.pageColor = k; else delete db.pageColor;
  save(); renderPage(); renderTopbar();
}
function toggleTheme() { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); }

/* ---------------- Render ---------------- */
function renderAll() { applyTheme(); renderSidebar(); renderTopbar(); renderPage(); }

let sbMobileOpen = false;
const sbOpen = () => isMobile() ? sbMobileOpen : db.sidebarOpen;
function setSidebar(open) {
  if (isMobile()) sbMobileOpen = open; else { db.sidebarOpen = open; save(); }
  $('#app').classList.toggle('sb-closed', !sbOpen());
}
addEventListener('resize', () => db && $('#app').classList.toggle('sb-closed', !sbOpen()));

function renderSidebar() {
  renderCredit();
  $('#app').classList.toggle('sb-closed', !sbOpen());
  $('#sidebar').style.setProperty('--sbw', db.sidebarW + 'px');
  $('.ws-name').textContent = db.workspace;
  const favs = Object.values(db.pages).filter(p => p.favorite && alive(p.id));
  $('#favSection').hidden = !favs.length;
  const fl = $('#favList'); fl.innerHTML = '';
  favs.forEach(p => fl.append(treeItem(p, 0, 'f')));
  const tr = $('#tree'); tr.innerHTML = '';
  childrenOf(null).forEach(id => tr.append(treeItem(db.pages[id], 0, 't')));
}

function treeItem(p, depth, scope) {
  const key = scope + p.id, open = !!db.expanded[key], kids = childrenOf(p.id);
  const wrap = h('div', { class: 'tree-node' });
  const row = h('div', { class: 'tree-row' + (p.id === db.current ? ' active' : ''), 'data-id': p.id, draggable: scope === 't' ? 'true' : null, style: { paddingLeft: (8 + depth * 14) + 'px' } });
  row.innerHTML = `<span class="tree-lead"><span class="tree-icon">${iconHtml(p)}</span><button class="tree-toggle${open ? ' open' : ''}" title="${open ? 'Ciutkan' : 'Bentangkan'}">${icon('chev')}</button></span><span class="tree-title">${esc(pTitle(p))}</span>${p.secure ? `<span class="tree-lock" title="Dikunci dengan kata sandi">${icon('lock')}</span>` : ''}<span class="tree-actions"><button class="ta-more" title="Hapus, duplikat, dan lainnya">${icon('dots')}</button><button class="ta-add" title="Tambah halaman di dalam">${icon('plus')}</button></span>`;
  row.addEventListener('click', e => {
    if (e.target.closest('.tree-toggle')) { db.expanded[key] = !open; save(); renderSidebar(); return; }
    if (e.target.closest('.ta-add')) { db.expanded[key] = true; const np = addPage(p.id); go(np.id); focusTitle(); return; }
    if (e.target.closest('.ta-more')) { pageContextMenu(p.id, e.target.closest('.ta-more').getBoundingClientRect()); return; }
    go(p.id);
  });
  row.addEventListener('contextmenu', e => { e.preventDefault(); pageContextMenu(p.id, pointRect(e)); });
  if (scope === 't') setupTreeDrag(row, p.id);
  wrap.append(row);
  if (open) {
    const c = h('div', { class: 'tree-children' });
    if (kids.length) kids.forEach(id => c.append(treeItem(db.pages[id], depth + 1, scope)));
    else c.append(h('div', { class: 'tree-empty', style: { paddingLeft: (8 + (depth + 1) * 14 + 30) + 'px' } }, 'Tidak ada halaman di dalam'));
    wrap.append(c);
  }
  return wrap;
}
const pointRect = e => ({ left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY, width: 0, height: 0 });

let dragPage = null;
function setupTreeDrag(row, id) {
  const clear = () => row.classList.remove('drop-before', 'drop-after', 'drop-inside');
  row.addEventListener('dragstart', e => { dragPage = id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); row.classList.add('dragging'); });
  row.addEventListener('dragend', () => { dragPage = null; $$('.tree-row').forEach(r => r.classList.remove('dragging', 'drop-before', 'drop-after', 'drop-inside')); });
  row.addEventListener('dragover', e => {
    if (!dragPage || dragPage === id || isDesc(dragPage, id)) return;
    e.preventDefault();
    const r = row.getBoundingClientRect(), y = (e.clientY - r.top) / r.height;
    const pos = y < .25 ? 'before' : y > .75 ? 'after' : 'inside';
    clear(); row.classList.add('drop-' + pos); row.dataset.pos = pos;
  });
  row.addEventListener('dragleave', clear);
  row.addEventListener('drop', e => { e.preventDefault(); const d = dragPage; dragPage = null; clear(); if (d) movePage(d, id, row.dataset.pos || 'inside'); });
}

function refreshTitles(p) {
  $$(`.tree-row[data-id="${p.id}"] .tree-title`).forEach(e => e.textContent = pTitle(p));
  renderTopbar();
}

function renderTopbar() {
  const p = cur(), bc = $('#breadcrumbs');
  bc.innerHTML = '';
  $('#favBtn').hidden = $('#pageMenuBtn').hidden = !p;
  if (!p) { $('#editedLabel').textContent = ''; $('#lockChip').hidden = true; $('#pwChip').hidden = true; document.title = 'iNOTE'; return; }
  const chain = [...ancestors(p.id), p];
  const show = chain.length > 4 ? [chain[0], '…', ...chain.slice(-2)] : chain;
  show.forEach((c, i) => {
    if (i) bc.append(h('span', { class: 'bc-sep' }, '/'));
    if (c === '…') { bc.append(h('span', { class: 'bc-item' }, '…')); return; }
    const it = h('button', { class: 'bc-item', onclick: () => go(c.id) });
    it.innerHTML = `${iconHtml(c, 'bc-ic')}<span class="bc-title">${esc(pTitle(c))}</span>`;
    bc.append(it);
  });
  $('#favBtn').innerHTML = icon(p.favorite ? 'starFill' : 'star');
  $('#favBtn').classList.toggle('on', !!p.favorite);
  $('#favBtn').title = p.favorite ? 'Hapus dari Favorit' : 'Tambahkan ke Favorit';
  const lc = $('#lockChip'); lc.hidden = !p.locked || isSealed(p); lc.innerHTML = icon('edit') + 'Hanya baca';
  const pw = $('#pwChip'); pw.hidden = !(p.secure && !isSealed(p)); pw.innerHTML = icon('lock') + 'Kunci';
  updateEdited();
  document.title = (p.icon ? p.icon + ' ' : '') + pTitle(p) + ' — iNOTE';
}
function updateEdited() { const p = cur(); $('#editedLabel').textContent = p ? 'Diedit ' + ago(p.updatedAt) : ''; }
setInterval(() => db && updateEdited(), 30000);

function renderPage() {
  hideToolbar(); closePeek(); clearBlockSel();
  const root = $('#page'); root.innerHTML = '';
  const p = cur();
  if (!p) {
    root.className = 'page';
    root.append(h('div', { class: 'empty-state' }, h('div', { class: 'big' }, '📝'), h('div', {}, 'Belum ada halaman yang dibuka.'), h('button', { class: 'btn-primary', onclick: newRootPage }, 'Buat halaman baru')));
    return;
  }
  const sealed = isSealed(p), ro = p.locked || sealed;
  root.className = `page font-${p.font}${p.full ? ' full' : ''}${p.small ? ' small' : ''}${ro ? ' locked' : ''}${p.lined ? ' paper-lined' : ''}${db.pageColor === 'light' ? ' pg-light' : db.pageColor === 'dark' ? ' pg-dark' : ''}`;
  if (p.cover) {
    const cv = h('div', { class: 'cover' }); cv.style.background = coverCss(p.cover);
    if (!ro) {
      const cc = h('div', { class: 'cover-ctrl' });
      cc.append(h('button', { onclick: e => coverPicker(e.currentTarget.getBoundingClientRect()) }, 'Ganti sampul'), h('button', { onclick: () => { p.cover = ''; touch(); renderPage(); } }, 'Hapus'));
      cv.append(cc);
    }
    root.append(cv);
  }
  const wrap = h('div', { class: 'page-wrap' + (p.cover ? ' has-cover' : '') + (p.icon ? ' has-icon' : '') });
  if (p.icon) wrap.append(h('div', { class: 'page-icon', title: ro ? null : 'Ganti ikon', onclick: e => { if (!ro) emojiPicker(e.currentTarget.getBoundingClientRect(), em => { p.icon = em; touch(); renderAll(); }); } }, p.icon));
  if (!ro) {
    const ctr = h('div', { class: 'page-controls' });
    if (!p.icon) ctr.append(h('button', { class: 'ghost', html: icon('smile') + 'Tambah ikon', onclick: () => { p.icon = randomEmoji(); touch(); renderAll(); } }));
    if (!p.cover) ctr.append(h('button', { class: 'ghost', html: icon('image') + 'Tambah sampul', onclick: () => { p.cover = COVERS[Math.floor(Math.random() * COVERS.length)]; touch(); renderPage(); } }));
    wrap.append(ctr);
  }
  const title = h('div', { class: 'page-title', 'data-field': 'title', contenteditable: ro ? 'false' : (PT ? 'plaintext-only' : 'true'), 'data-ph': 'Tanpa Judul', spellcheck: 'false' });
  title.textContent = p.title;
  if (sealed) { wrap.append(title, lockScreen(p)); root.append(wrap); return; }
  ensureHist(p);
  const paper = h('div', { class: 'paper' }, h('div', { id: 'editor', class: 'editor' }));
  if (!p.locked) paper.append(h('div', { class: 'editor-pad', onclick: padClick }));
  wrap.append(title, paper);
  root.append(wrap);
  renderBlocks();
}

function isEmptyPage(p) { return p.blocks.every(b => b.type === 'text' && !tidy(b.html)); }
function maybeTemplates() {
  const p = cur(); if (!p) return;
  const ex = $('#tpl'), show = isEmptyPage(p) && !p.locked && !p.lined;
  if (show && !ex) {
    const box = h('div', { id: 'tpl', class: 'tpl' }, h('div', { class: 'tpl-hint' }, 'Tekan Enter untuk mulai menulis di halaman kosong, atau mulai dengan templat:'));
    TEMPLATES.forEach(t => box.append(h('button', { class: 'tpl-item', onclick: () => applyTemplate(cur(), t) }, h('span', { class: 'tpl-ic' }, t.icon), t.label)));
    $('#editor').after(box);
  } else if (!show && ex) ex.remove();
}

function fmtNum(n, lvl) {
  const m = lvl % 3;
  if (m === 0) return String(n);
  if (m === 1) { let s = ''; while (n > 0) { n--; s = String.fromCharCode(97 + (n % 26)) + s; n = Math.floor(n / 26); } return s; }
  const r = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']];
  let s = ''; for (const [v, k] of r) while (n >= v) { s += k; n -= v; } return s;
}

function renderBlocks() {
  const ed = $('#editor'); if (!ed) return;
  xsel.active = false; xsel.saved = []; // DOM lama dibuang: mode seleksi lintas blok berakhir
  const p = cur(); ed.innerHTML = '';
  const counts = [];
  for (const b of p.blocks) {
    const lvl = b.indent || 0; let num = 0;
    if (b.type === 'number') { counts[lvl] = (counts[lvl] || 0) + 1; counts.length = lvl + 1; num = counts[lvl]; }
    else counts.length = lvl;
    ed.append(renderBlock(b, num, p.locked));
  }
  maybeTemplates();
  setupSnap();
}

/* Kertas bergaris: tinggi setiap blok dibulatkan ke kelipatan jarak garis (--lh),
   supaya teks setelah callout, gambar, tabel, Kanban, dll. tetap pas di atas garis. */
let snapRO = null;
function snapBlock(el) {
  const pg = $('#page');
  if (!pg || !pg.classList.contains('paper-lined')) { el.style.paddingBottom = ''; return; }
  const lh = parseFloat(getComputedStyle(pg).getPropertyValue('--lh')) || 26;
  const curPad = parseFloat(el.style.paddingBottom) || 0;
  const hgt = el.getBoundingClientRect().height - curPad;
  if (hgt <= 0) return;
  const pad = Math.ceil(hgt / lh - 0.02) * lh - hgt;
  const want = pad > 0.5 ? pad : 0;
  if (Math.abs(want - curPad) > 0.5) el.style.paddingBottom = want ? want + 'px' : '';
}
function setupSnap() {
  if (snapRO) snapRO.disconnect();
  if (!$('#page').classList.contains('paper-lined')) return;
  if (!snapRO) snapRO = new ResizeObserver(entries => entries.forEach(e => snapBlock(e.target)));
  $$('#editor > .block').forEach(b => snapRO.observe(b));
}

function renderBlock(b, num, lock) {
  const ce = lock ? 'false' : 'true';
  const w = h('div', { class: `block b-${b.type}`, 'data-id': b.id });
  if (b.indent) w.style.setProperty('--ind', b.indent);
  if (!lock) {
    const hd = h('div', { class: 'handle' });
    hd.innerHTML = `<button class="h-add" title="Klik untuk menambah blok di bawah">${icon('plus')}</button><button class="h-drag" draggable="true" title="Seret untuk memindahkan&#10;Klik untuk membuka menu">${icon('drag')}</button>`;
    w.append(hd);
  }
  const body = h('div', { class: 'bbody' + colorCls(b.color) });
  const content = (ph, extra = '') => { const c = h('div', { class: 'content' + extra, contenteditable: ce, 'data-field': 'html', 'data-ph': ph }); c.innerHTML = b.html || ''; return c; };
  switch (b.type) {
    case 'text': body.append(content("Tulis sesuatu, atau ketik '/' untuk perintah…")); break;
    case 'h1': body.append(content('Judul 1')); break;
    case 'h2': body.append(content('Judul 2')); break;
    case 'h3': body.append(content('Judul 3')); break;
    case 'bullet': body.append(h('div', { class: 'marker' }, ['•', '◦', '▪'][(b.indent || 0) % 3]), content('Daftar')); break;
    case 'number': body.append(h('div', { class: 'marker num' }, fmtNum(num, b.indent || 0) + '.'), content('Daftar')); break;
    case 'todo': {
      const ck = h('div', { class: 'check' + (b.checked ? ' on' : ''), role: 'checkbox', 'aria-checked': String(!!b.checked) });
      if (b.checked) ck.innerHTML = '<svg viewBox="0 0 14 14"><path d="M5.5 11.2 1.8 7.5l1.1-1.1 2.6 2.6 5.6-5.6 1.1 1.1z" fill="currentColor"/></svg>';
      body.append(ck, content('Tugas', b.checked ? ' done' : ''));
      break;
    }
    case 'toggle': {
      const row = h('div', { class: 'trow' });
      row.append(h('button', { class: 'tarrow' + (b.open ? ' open' : ''), title: b.open ? 'Ciutkan' : 'Bentangkan', html: '<svg viewBox="0 0 12 12"><path d="M4 2.5 8.5 6 4 9.5z" fill="currentColor"/></svg>' }), content('Toggle'));
      body.append(row);
      if (b.open) { const tb = h('div', { class: 'tbody', contenteditable: ce, 'data-field': 'body', 'data-ph': 'Toggle kosong. Klik untuk menulis di dalamnya.' }); tb.innerHTML = b.body || ''; body.append(tb); }
      break;
    }
    case 'quote': body.append(content('Kutipan')); break;
    case 'callout': body.append(h('button', { class: 'callout-icon', text: b.icon || '💡', title: 'Ganti ikon' }), content('Ketik sesuatu…')); break;
    case 'code': {
      const top = h('div', { class: 'code-top' });
      top.append(h('button', { class: 'code-lang', text: (b.lang || 'Teks biasa') + ' ▾' }), h('button', { class: 'code-copy', text: 'Salin' }));
      const pre = h('pre', { class: 'content code', contenteditable: lock ? 'false' : (PT ? 'plaintext-only' : 'true'), 'data-field': 'code', spellcheck: 'false' });
      pre.textContent = b.html || '';
      body.append(top, pre);
      break;
    }
    case 'divider': body.append(h('div', { class: 'hr' })); break;
    case 'image': {
      if (b.url) {
        const fig = h('figure', { class: 'img-wrap' });
        fig.append(h('img', { src: b.url, alt: htmlToText(b.caption) || 'Gambar', draggable: 'false', loading: 'lazy' }));
        if (!lock) fig.append(h('div', { class: 'img-ctrl' }, h('button', { class: 'chip', 'data-act': 'img-change' }, 'Ganti'), h('button', { class: 'chip', 'data-act': 'img-del' }, 'Hapus')));
        const cap = h('div', { class: 'caption', contenteditable: ce, 'data-field': 'caption', 'data-ph': 'Tulis keterangan…' });
        cap.innerHTML = b.caption || ''; fig.append(cap);
        fig.style.margin = '4px 0';
        body.append(fig);
      } else body.append(h('div', { class: 'img-empty', 'data-act': 'img-change', html: icon('image') + '<span>Tambahkan gambar</span>' }));
      break;
    }
    case 'page': {
      const lp = db.pages[b.pageId], ok = lp && alive(lp.id);
      const a = h('div', { class: 'plink' + (ok ? '' : ' gone'), 'data-act': 'open-page' });
      a.innerHTML = ok ? `${iconHtml(lp, 'plink-ic')}<span class="plink-title">${esc(pTitle(lp))}</span>` : `${icon('doc', 'plink-ic')}<span class="plink-title">Halaman dihapus</span>`;
      body.append(a);
      break;
    }
    case 'table': body.append(renderTable(b, lock)); break;
    case 'board': body.append(renderBoard(b, lock)); break;
    case 'vault': body.append(renderVault(b, lock)); break;
    case 'bookmark': body.append(renderBookmark(b, lock)); break;
    case 'embed': body.append(renderEmbed(b, lock)); break;
  }
  w.append(body);
  return w;
}

/* ---------- Tabel: lebar kolom bisa digeser, bilah + untuk kolom/baris (klik atau tarik) ---------- */
const TBL_W = 160, TBL_ROW_H = 36;
function colWidths(b) {
  const n = b.rows[0].length, w = (b.widths || []).slice(0, n);
  while (w.length < n) w.push(TBL_W);
  return w;
}
const tblTip = kind => `<span class="tbl-tip"><b>Klik</b> untuk menambahkan ${kind} baru<br><b>Tarik</b> untuk menambah atau menghapus ${kind}</span>`;
function renderTable(b, lock) {
  const widths = colWidths(b), sum = widths.reduce((a, c) => a + c, 0);
  const t = h('table', { class: 'tbl' + (b.header ? ' head' : '') });
  t.style.width = sum + 'px';
  const cg = h('colgroup'); widths.forEach(w => { const c = h('col'); c.style.width = w + 'px'; cg.append(c); }); t.append(cg);
  b.rows.forEach((row, r) => {
    const tr = h('tr');
    row.forEach((cell, c) => {
      const d = h('div', { class: 'cell', contenteditable: lock ? 'false' : 'true', 'data-field': 'cell', 'data-r': r, 'data-c': c });
      d.innerHTML = cell; tr.append(h('td', {}, d));
    });
    t.append(tr);
  });
  const inner = h('div', { class: 'tbl-inner' + (lock ? ' ro' : '') }, t);
  if (!lock) {
    let x = 0;
    widths.forEach((w, i) => {
      x += w;
      const rz = h('div', { class: 'col-rz', title: 'Tarik untuk mengubah lebar kolom' });
      rz.style.left = (x - 5) + 'px';
      rz.addEventListener('mousedown', e => startColResize(e, b, i, inner));
      inner.append(rz);
    });
    const addC = h('div', { class: 'tbl-addcol', html: icon('plus') + tblTip('kolom') });
    addC.style.left = (sum + 4) + 'px';
    addC.addEventListener('mousedown', e => startTblAddDrag(e, b, 'col'));
    const addR = h('div', { class: 'tbl-addrow', html: icon('plus') + tblTip('baris') });
    addR.style.width = sum + 'px';
    addR.addEventListener('mousedown', e => startTblAddDrag(e, b, 'row'));
    inner.append(addC, addR);
  }
  const out = h('div', { class: 'tbl-outer' }, h('div', { class: 'tbl-wrap' }, inner));
  if (!lock) {
    const ctl = h('div', { class: 'tbl-ctrl' });
    [['row-', '− Baris'], ['col-', '− Kolom'], ['head', 'Baris judul']].forEach(([a, l]) =>
      ctl.append(h('button', { class: 'chip' + (a === 'head' && b.header ? ' on' : ''), 'data-act': 'tbl-' + a }, l)));
    out.append(ctl);
  }
  return out;
}
function rerenderBlockEl(b) {
  const el = $(`#editor .block[data-id="${b.id}"]`);
  if (el) { el.replaceWith(renderBlock(b, 0, cur().locked)); setupSnap(); }
}
/* Geser garis batas kolom untuk mengubah lebarnya. */
function startColResize(e, b, i, inner) {
  if (e.button !== 0) return;
  e.preventDefault(); e.stopPropagation();
  const widths = colWidths(b), sx = e.clientX, sw = widths[i];
  const t = $('table', inner), cols = $$('col', t), rzs = $$('.col-rz', inner);
  const addC = $('.tbl-addcol', inner), addR = $('.tbl-addrow', inner);
  rzs[i].classList.add('active'); document.body.classList.add('drag-colsize');
  const apply = () => {
    cols[i].style.width = widths[i] + 'px';
    const sum = widths.reduce((a, c) => a + c, 0);
    t.style.width = sum + 'px';
    let x = 0; rzs.forEach((r, k) => { x += widths[k]; r.style.left = (x - 5) + 'px'; });
    if (addC) addC.style.left = (sum + 4) + 'px';
    if (addR) addR.style.width = sum + 'px';
  };
  const mv = ev => { widths[i] = Math.max(60, Math.round(sw + ev.clientX - sx)); apply(); };
  const up = () => {
    document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up);
    rzs[i].classList.remove('active'); document.body.classList.remove('drag-colsize');
    if (widths[i] !== sw) { b.widths = widths; touch(); }
  };
  document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
}
/* Bilah +: klik = tambah 1; tarik = tambah/hapus beberapa (hanya yang kosong yang dihapus). */
function startTblAddDrag(e, b, kind) {
  if (e.button !== 0) return;
  e.preventDefault(); e.stopPropagation();
  const isCol = kind === 'col';
  const count = () => isCol ? b.rows[0].length : b.rows.length;
  const start = count(), sx = e.clientX, sy = e.clientY, unit = isCol ? TBL_W : TBL_ROW_H;
  const empty = html => !tmp(html).textContent.trim();
  const add = () => {
    if (isCol) { b.widths = colWidths(b); b.rows.forEach(r => r.push('')); b.widths.push(TBL_W); }
    else b.rows.push(Array(b.rows[0].length).fill(''));
  };
  const canRemove = () => count() > 1 && (isCol ? b.rows.every(r => empty(r[r.length - 1])) : b.rows[b.rows.length - 1].every(empty));
  const remove = () => {
    if (isCol) { b.rows.forEach(r => r.pop()); if (b.widths) b.widths.length = b.rows[0].length; }
    else b.rows.pop();
  };
  const setCount = n => {
    n = Math.max(1, n); const before = count();
    while (count() < n) add();
    while (count() > n && canRemove()) remove();
    if (count() !== before) rerenderBlockEl(b);
  };
  let moved = false;
  document.body.classList.add(isCol ? 'drag-addcol' : 'drag-addrow');
  const mv = ev => {
    const d = isCol ? ev.clientX - sx : ev.clientY - sy;
    if (Math.abs(d) > 5) moved = true;
    if (moved) setCount(start + Math.round(d / unit));
  };
  const up = () => {
    document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up);
    document.body.classList.remove('drag-addcol', 'drag-addrow');
    if (!moved) setCount(start + 1);
    if (count() !== start) touch();
  };
  document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
}

function renderBoard(b, lock) {
  const bd = h('div', { class: 'board' });
  b.columns.forEach(col => {
    const c = h('div', { class: 'bcol', 'data-col': col.id });
    c.style.background = `color-mix(in srgb, var(--bg-${col.color}) 45%, transparent)`;
    const head = h('div', { class: 'bcol-head' });
    head.append(h('span', { class: `pill bg-${col.color}`, contenteditable: lock ? 'false' : 'true', 'data-field': 'colname', 'data-col': col.id, spellcheck: 'false', text: col.name }), h('span', { class: 'bcount', text: col.cards.length }));
    if (!lock) head.append(h('span', { class: 'bcol-acts' },
      h('button', { class: 'icon-btn sm', 'data-act': 'col-menu', 'data-col': col.id, title: 'Opsi grup', html: icon('dots') }),
      h('button', { class: 'icon-btn sm', 'data-act': 'card-add', 'data-col': col.id, title: 'Kartu baru', html: icon('plus') })));
    c.append(head);
    const list = h('div', { class: 'bcards', 'data-col': col.id });
    col.cards.forEach(cd => {
      const card = h('div', { class: 'card', draggable: lock ? 'false' : 'true', 'data-card': cd.id, 'data-col': col.id });
      const tx = h('div', { class: 'card-text', 'data-field': 'card', 'data-col': col.id, 'data-card': cd.id, 'data-ph': 'Tanpa judul' });
      tx.textContent = cd.text; card.append(tx);
      if (!lock) card.append(h('button', { class: 'card-del', 'data-act': 'card-del', 'data-col': col.id, 'data-card': cd.id, title: 'Hapus kartu', html: icon('trash') }));
      list.append(card);
    });
    c.append(list);
    if (!lock) c.append(h('button', { class: 'bnew', 'data-act': 'card-add', 'data-col': col.id, html: icon('plus') + 'Baru' }));
    bd.append(c);
  });
  if (!lock) bd.append(h('button', { class: 'badd', 'data-act': 'col-add', html: icon('plus') + 'Tambah grup' }));
  return bd;
}

/* ---------------- Blok Password (pengelola akun) ---------------- */
const VAULT_CATS = [
  ['Sosial Media', 'blue', '💬'], ['Email', 'red', '✉️'], ['Bank & Keuangan', 'green', '🏦'], ['Belanja', 'orange', '🛒'],
  ['Kerja', 'purple', '💼'], ['Game', 'pink', '🎮'], ['Wi-Fi', 'yellow', '📶'], ['Lainnya', 'gray', '📁'],
];
const AVATAR_COLORS = ['#0f7b6c', '#0b6e99', '#6940a5', '#ad1a72', '#d9730d', '#b58a00', '#e03e3e', '#64473a', '#2e7d32', '#455a64'];
const vaultFilter = {}; // id blok -> teks pencarian (tidak disimpan)
function genPassword(n = 16) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?-_+=';
  const r = crypto.getRandomValues(new Uint32Array(n));
  return [...r].map(x => chars[x % chars.length]).join('');
}
function avatarEl(it, cls = 'v-ava') {
  const name = (it.name || '').trim();
  let hsh = 0; for (const ch of name) hsh = (hsh * 31 + ch.codePointAt(0)) >>> 0;
  const el = h('span', { class: cls, text: name ? [...name][0].toUpperCase() : '?' });
  el.style.background = name ? AVATAR_COLORS[hsh % AVATAR_COLORS.length] : '#0f7b6c';
  return el;
}
function catPill(name) {
  const c = VAULT_CATS.find(x => x[0] === name);
  if (!name) return h('span', { class: 'v-empty' }, 'Kosong');
  return h('span', { class: `v-pill bg-${c ? c[1] : 'gray'}` }, `${c ? c[2] + ' ' : ''}${name}`);
}
const fmtShort = ts => ts ? new Date(ts).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
const normUrl = u => !u ? '' : /^[a-z]+:\/\//i.test(u) ? u : 'https://' + u;
function copyText(txt, what) {
  if (!txt) { toast(`${what} masih kosong`); return; }
  navigator.clipboard?.writeText(txt).then(() => toast(`${what} disalin`), () => toast('Gagal menyalin'));
}

function renderVault(b, lock) {
  const wrap = h('div', { class: 'vault' });
  const q = h('input', { class: 'v-search', placeholder: 'Cari…', type: 'search' });
  q.value = vaultFilter[b.id] || '';
  q.addEventListener('input', () => { vaultFilter[b.id] = q.value; refreshVault(b.id); });
  const head = h('div', { class: 'v-head' },
    h('span', { class: 'v-tab', html: '▦ Tabel' }),
    h('span', { class: 'v-count' }), h('span', { class: 'grow' }),
    h('span', { class: 'v-searchbox', html: icon('search') }, q),
    lock ? null : h('button', { class: 'btn-primary v-new', onclick: () => addVaultItem(b) }, 'Baru'));
  const table = h('div', { class: 'v-table' });
  const cols = [['Aa', 'Nama'], ['👤', 'Username'], ['🔑', 'Password'], ['🔗', 'Alamat'], ['🏷️', 'Kategori'], ['🕒', 'Diperbarui']];
  const hr = h('div', { class: 'v-row v-hrow' });
  cols.forEach(([ic, l], i) => {
    const c = h('div', { class: 'v-cell', html: `<span class="v-hic">${ic}</span>${l}` });
    if (i === 0) {
      c.classList.add('v-sort');
      c.append(h('span', { class: 'v-arrow' }, b.sort === 'desc' ? '↓' : '↑'));
      c.addEventListener('click', () => { b.sort = b.sort === 'desc' ? 'asc' : 'desc'; touch(); refreshVault(b.id); });
    }
    hr.append(c);
  });
  table.append(hr, h('div', { class: 'v-body' }));
  wrap.append(head, h('div', { class: 'v-scroll' }, table));
  if (!lock) wrap.append(h('button', { class: 'v-add', html: icon('plus') + 'Baru', onclick: () => addVaultItem(b) }));
  fillVaultRows(wrap, b);
  return wrap;
}
function fillVaultRows(wrap, b) {
  const body = $('.v-body', wrap); body.innerHTML = '';
  const f = (vaultFilter[b.id] || '').toLowerCase().trim();
  let items = b.items.filter(it => !f || [it.name, it.username, it.url, it.category].some(x => String(x || '').toLowerCase().includes(f)));
  items = [...items].sort((a, c) => (a.name || '').localeCompare(c.name || '', 'id', { sensitivity: 'base' }) * (b.sort === 'desc' ? -1 : 1));
  $('.v-count', wrap).textContent = b.items.length ? `${b.items.length} akun` : '';
  if (!items.length) body.append(h('div', { class: 'v-none' }, f ? 'Tidak ada yang cocok.' : 'Belum ada akun. Klik "Baru" untuk menambah.'));
  items.forEach(it => {
    const row = h('div', { class: 'v-row' + (peek.item === it.id ? ' on' : '') });
    row.append(
      h('div', { class: 'v-cell v-name' }, avatarEl(it), h('span', { class: 'v-nt' + (it.name ? '' : ' muted') }, it.name || 'Tanpa judul')),
      h('div', { class: 'v-cell' }, it.username || ''),
      h('div', { class: 'v-cell v-mask' }, it.password ? '••••••••' : ''),
      h('div', { class: 'v-cell v-url' }, (it.url || '').replace(/^https?:\/\//, '')),
      h('div', { class: 'v-cell' }, it.category ? catPill(it.category) : ''),
      h('div', { class: 'v-cell v-date' }, fmtShort(it.updatedAt)));
    row.addEventListener('click', () => openPeek(b.id, it.id));
    body.append(row);
  });
}
function refreshVault(blockId) {
  const bEl = $(`#editor .block[data-id="${blockId}"] .vault`), b = getBlock(blockId);
  if (bEl && b) fillVaultRows(bEl, b);
}
function addVaultItem(b) {
  const it = { id: uid(), name: '', username: '', password: '', url: '', category: '', notes: '', updatedAt: Date.now() };
  b.items.push(it); vaultFilter[b.id] = '';
  const s = $(`#editor .block[data-id="${b.id}"] .v-search`); if (s) s.value = '';
  touch(); refreshVault(b.id); openPeek(b.id, it.id, true);
}

/* Panel samping (detail akun) */
const peek = { el: null, block: null, item: null };
function closePeek() {
  if (!peek.el) return;
  peek.el.remove(); const bid = peek.block;
  Object.assign(peek, { el: null, block: null, item: null });
  refreshVault(bid);
}
function openPeek(blockId, itemId, focusName) {
  closePeek();
  const p = cur(), b = getBlock(blockId), it = b && b.items.find(x => x.id === itemId);
  if (!it) return;
  const ro = p.locked;
  Object.assign(peek, { block: blockId, item: itemId });
  const back = h('div', { class: 'peek-back' });
  back.addEventListener('mousedown', e => { if (e.target === back) closePeek(); });
  const panel = h('div', { class: 'peek' });
  back.append(panel); document.body.append(back); peek.el = back;
  refreshVault(blockId);

  let ava = avatarEl(it, 'pk-ava');
  const dateEl = h('span', { class: 'pk-val muted' }, fmtShort(it.updatedAt));
  const changed = () => {
    it.updatedAt = Date.now(); touch(); refreshVault(blockId);
    dateEl.textContent = fmtShort(it.updatedAt);
    const na = avatarEl(it, 'pk-ava'); ava.replaceWith(na); ava = na;
  };
  const input = (field, ph, type = 'text') => {
    const i = h('input', { class: 'pk-input', placeholder: ph, type, spellcheck: 'false', autocomplete: 'off' });
    i.value = it[field] || ''; i.readOnly = ro;
    i.addEventListener('input', () => { it[field] = i.value; changed(); });
    return i;
  };
  const btn = (html, title, fn) => h('button', { class: 'pk-btn', title, html, onclick: fn });
  const row = (ic, label, val, ...acts) => h('div', { class: 'pk-row' }, h('span', { class: 'pk-label' }, h('span', { class: 'pk-ic' }, ic), label), h('span', { class: 'pk-valwrap' }, val), h('span', { class: 'pk-acts' }, ...acts));

  const top = h('div', { class: 'pk-top' },
    h('button', { class: 'icon-btn', title: 'Tutup (Esc)', html: icon('dblLeft', 'flip'), onclick: closePeek }),
    h('span', { class: 'grow' }),
    ro ? null : h('button', { class: 'icon-btn', title: 'Hapus akun ini', html: icon('trash'), onclick: () => {
      const i = b.items.indexOf(it); if (i < 0) return;
      b.items.splice(i, 1); touch(); closePeek();
      toast(`"${it.name || 'Tanpa judul'}" dihapus`, 'Batalkan', () => { const bb = getBlock(blockId); if (bb) { bb.items.splice(Math.min(i, bb.items.length), 0, it); touch(); refreshVault(blockId); } });
    } }));

  const name = h('input', { class: 'pk-title', placeholder: 'Tanpa judul', spellcheck: 'false' });
  name.value = it.name || ''; name.readOnly = ro;
  name.addEventListener('input', () => { it.name = name.value; changed(); });

  const user = input('username', 'Email / nama pengguna');
  const pass = input('password', 'Kata sandi', 'password');
  const eye = btn('👁️', 'Tampilkan / sembunyikan', () => { pass.type = pass.type === 'password' ? 'text' : 'password'; eye.classList.toggle('on', pass.type === 'text'); });
  const url = input('url', 'https://…');
  const catBtn = h('button', { class: 'pk-cat' }, catPill(it.category));
  catBtn.addEventListener('click', () => {
    if (ro) return;
    menu(catBtn.getBoundingClientRect(), [{ section: 'Pilih kategori' },
      ...VAULT_CATS.map(([n, c, e]) => ({ icHtml: `<span class="swatch bg-${c}">${e}</span>`, label: n, check: it.category === n, action: () => { it.category = n; catBtn.replaceChildren(catPill(n)); changed(); } })),
      'sep', { ic: 'trash', label: 'Kosongkan', action: () => { it.category = ''; catBtn.replaceChildren(catPill('')); changed(); } }]);
  });

  const notes = h('textarea', { class: 'pk-notes', placeholder: 'Tulis catatan di sini… (misalnya: PIN, pertanyaan keamanan)', rows: 3 });
  notes.value = it.notes || ''; notes.readOnly = ro;
  const grow = () => { notes.style.height = 'auto'; notes.style.height = notes.scrollHeight + 'px'; };
  notes.addEventListener('input', () => { it.notes = notes.value; grow(); changed(); });

  panel.append(top, h('div', { class: 'pk-body' },
    ava, name,
    h('div', { class: 'pk-props' },
      row('👤', 'Username', user, btn(icon('copy'), 'Salin username', () => copyText(it.username, 'Username'))),
      row('🔑', 'Password', pass, eye, btn(icon('copy'), 'Salin password', () => copyText(it.password, 'Password'))),
      row('🔗', 'Alamat', url, btn(icon('external'), 'Buka situs', () => it.url ? window.open(normUrl(it.url), '_blank', 'noopener') : toast('Alamat masih kosong')), btn(icon('copy'), 'Salin alamat', () => copyText(it.url, 'Alamat'))),
      row('🏷️', 'Kategori', catBtn),
      row('🕒', 'Diperbarui', dateEl)),
    h('div', { class: 'pk-sep' }),
    h('div', { class: 'pk-notes-label' }, '📝 Catatan'), notes));
  setTimeout(grow);
  if (focusName && !ro) setTimeout(() => name.focus(), 50);
}

/* ---------------- Kursor & seleksi ---------------- */
function caretOffset(el) {
  const s = getSelection(); if (!s.rangeCount) return 0;
  const r = s.getRangeAt(0); if (!el.contains(r.startContainer)) return 0;
  const pre = document.createRange(); pre.selectNodeContents(el); pre.setEnd(r.startContainer, r.startOffset);
  return pre.toString().length;
}
function locate(el, off) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, last = null;
  while ((n = w.nextNode())) { last = n; if (off <= n.length) return { node: n, offset: off }; off -= n.length; }
  if (last) return { node: last, offset: last.length };
  return { node: el, offset: 0 };
}
function setCaret(el, off) {
  if (!el) return;
  el.focus({ preventScroll: true });
  const s = getSelection(), r = document.createRange();
  if (off === 'end') { r.selectNodeContents(el); r.collapse(false); }
  else { const { node, offset } = locate(el, off || 0); r.setStart(node, offset); r.collapse(true); }
  s.removeAllRanges(); s.addRange(r);
  const rect = el.getBoundingClientRect(), sc = $('#scroller').getBoundingClientRect();
  if (rect.bottom > sc.bottom - 40 || rect.top < sc.top + 10) el.scrollIntoView({ block: 'nearest' });
}
function deleteTextRange(el, a, z) {
  const A = locate(el, a), Z = locate(el, z), r = document.createRange();
  r.setStart(A.node, A.offset); r.setEnd(Z.node, Z.offset); r.deleteContents();
}
function splitAtCaret(el) {
  let s = getSelection();
  if (!s.rangeCount || !el.contains(s.getRangeAt(0).startContainer) || !el.contains(s.getRangeAt(0).endContainer)) setCaret(el, 'end');
  s = getSelection();
  const r = s.getRangeAt(0);
  r.deleteContents();
  const after = document.createRange(); after.selectNodeContents(el); after.setStart(r.startContainer, r.startOffset);
  const d = document.createElement('div'); d.append(after.extractContents());
  return [tidy(el.innerHTML), tidy(d.innerHTML)];
}
const caretCollapsed = () => getSelection().isCollapsed;
function caretRect() {
  const s = getSelection(); if (!s.rangeCount) return null;
  const r = s.getRangeAt(0).cloneRange(); r.collapse(true);
  return r.getClientRects()[0] || null;
}
function onFirstLine(f) {
  if (caretOffset(f) === 0) return true;
  const rect = caretRect(); if (!rect) return false;
  const lh = parseFloat(getComputedStyle(f).lineHeight) || 24;
  return rect.top < f.getBoundingClientRect().top + lh * .9;
}
function onLastLine(f) {
  if (caretOffset(f) === f.textContent.length) return true;
  const rect = caretRect(); if (!rect) return false;
  const lh = parseFloat(getComputedStyle(f).lineHeight) || 24;
  return rect.bottom > f.getBoundingClientRect().bottom - lh * .9;
}
function fieldOf(id) { return $(`#editor .block[data-id="${id}"] [data-field="html"], #editor .block[data-id="${id}"] [data-field="code"]`); }
function focusBlock(id, pos = 'end') { const f = fieldOf(id); if (f) setCaret(f, pos); }
function focusTitle(pos = 'end') { const t = $('.page-title'); if (t) setCaret(t, pos); }
function neighborEditable(id, dir) {
  const blocks = $$('#editor > .block'); let i = blocks.findIndex(b => b.dataset.id === id);
  for (i += dir; i >= 0 && i < blocks.length; i += dir) {
    const f = blocks[i].querySelector('[data-field="html"],[data-field="code"]');
    if (f) return f;
  }
  return null;
}

/* ---------------- Operasi blok ---------------- */
function convertType(b, type) {
  if (b.type === type) return;
  const old = b.type; let html = b.html || '';
  if (type === 'code') html = htmlToText(html);
  else if (old === 'code') html = esc(html).replace(/\n/g, '<br>');
  const keep = { id: b.id, indent: type === 'code' ? 0 : b.indent, color: b.color };
  for (const k of Object.keys(b)) delete b[k];
  Object.assign(b, newBlock(type), keep, { html });
  if (!b.indent) delete b.indent;
  if (!b.color) delete b.color;
}
function insertAfterId(id, nb) { const p = cur(); p.blocks.splice(idxOf(id) + 1, 0, nb); }
function replaceBlock(old, nb) { const p = cur(); p.blocks[idxOf(old.id)] = nb; }

function deleteBlock(id) {
  const p = cur(), i = idxOf(id), b = p.blocks[i];
  if (!b) return;
  if (b.type === 'page' && db.pages[b.pageId] && alive(b.pageId)) { trashPage(b.pageId); return; }
  p.blocks.splice(i, 1); ensureBlock(p); touch(); renderBlocks();
  toast('Blok dihapus', 'Batalkan', () => {
    const pg = db.pages[p.id]; if (!pg) return;
    if (pg.blocks.length === 1 && pg.blocks[0].type === 'text' && !tidy(pg.blocks[0].html)) pg.blocks = [];
    pg.blocks.splice(Math.min(i, pg.blocks.length), 0, b); save();
    if (db.current === pg.id) renderBlocks();
  });
}
function duplicateBlock(id) {
  const p = cur(), i = idxOf(id), b = p.blocks[i];
  const c = JSON.parse(JSON.stringify(b)); c.id = uid();
  if (c.type === 'board') c.columns.forEach(col => { col.id = uid(); col.cards.forEach(cd => cd.id = uid()); });
  if (c.type === 'page' && db.pages[b.pageId] && alive(b.pageId)) {
    const np = duplicatePage(b.pageId, p.id);
    p.children.splice(p.children.indexOf(b.pageId) + 1, 0, np.id); c.pageId = np.id; renderSidebar();
  }
  p.blocks.splice(i + 1, 0, c); touch(); renderBlocks(); focusBlock(c.id, 'end');
}
function moveBlock(id, dir) {
  const p = cur(), i = idxOf(id), j = i + dir;
  if (j < 0 || j >= p.blocks.length) return;
  const a = document.activeElement;
  const off = a && a.closest && a.closest(`.block[data-id="${id}"]`) ? caretOffset(a) : 'end';
  [p.blocks[i], p.blocks[j]] = [p.blocks[j], p.blocks[i]];
  touch(); renderBlocks(); focusBlock(id, off);
}
function moveBlockTo(id, targetId, after) {
  if (id === targetId) return;
  const p = cur(), i = idxOf(id); if (i < 0) return;
  const [b] = p.blocks.splice(i, 1);
  let j = idxOf(targetId); if (j < 0) j = p.blocks.length - 1;
  p.blocks.splice(after ? j + 1 : j, 0, b);
  touch(); renderBlocks();
}
function padClick() {
  const p = cur(); if (!p || p.locked) return;
  const last = p.blocks[p.blocks.length - 1];
  if (last && last.type === 'text' && !tidy(last.html)) focusBlock(last.id, 0);
  else { const nb = newBlock(); p.blocks.push(nb); touch(); renderBlocks(); focusBlock(nb.id, 0); }
}
function addBelowWithSlash(b) {
  let target = b;
  if (!(b.type === 'text' && !tidy(b.html))) { target = newBlock(); target.indent = b.indent; if (!target.indent) delete target.indent; insertAfterId(b.id, target); }
  target.html = '/'; touch(); renderBlocks();
  const f = fieldOf(target.id); setCaret(f, 1); openSlash(f, target, 0);
}

function runCommand(type, b) {
  const p = cur(), empty = !tidy(b.html);
  if (type === 'page') {
    const np = addPage(p.id, {}, false);
    const lb = B('page', '', { pageId: np.id });
    if (empty) replaceBlock(b, lb); else insertAfterId(b.id, lb);
    touch(); go(np.id); focusTitle(); return;
  }
  if (TEXT_TYPES.has(type)) {
    if (empty) { convertType(b, type); touch(); renderBlocks(); focusBlock(b.id, 0); }
    else { const nb = newBlock(type); if (b.indent && type !== 'code') nb.indent = b.indent; insertAfterId(b.id, nb); touch(); renderBlocks(); focusBlock(nb.id, 0); }
    return;
  }
  const nb = newBlock(type);
  if (empty) { nb.id = b.id; replaceBlock(b, nb); } else insertAfterId(b.id, nb);
  const i = idxOf(nb.id); let next = p.blocks[i + 1];
  if (!next || !TEXT_TYPES.has(next.type)) { next = newBlock(); p.blocks.splice(i + 1, 0, next); }
  touch(); renderBlocks();
  if (type === 'image') { const el = $(`.block[data-id="${nb.id}"] .img-empty`); imagePicker(nb, el.getBoundingClientRect()); }
  else if (type === 'bookmark' || type === 'embed') { const el = $(`.block[data-id="${nb.id}"] .img-empty`); linkBlockPicker(nb, el.getBoundingClientRect()); }
  else if (type === 'table') setCaret($(`.block[data-id="${nb.id}"] .cell`), 0);
  else focusBlock(next.id, 0);
}

/* ---------------- Pilih banyak blok (Ctrl+A dua kali) ---------------- */
const bsel = { ids: new Set(), bar: null };
const hasBlockSel = () => bsel.ids.size > 0;
function selectAllBlocks() {
  const p = cur(); if (!p || isSealed(p) || !$('#editor')) return;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  getSelection().removeAllRanges();
  closeSlash(); hideToolbar();
  bsel.ids = new Set(p.blocks.map(b => b.id));
  paintBlockSel();
}
function clearBlockSel() {
  if (!hasBlockSel()) return;
  bsel.ids.clear(); paintBlockSel();
}
function paintBlockSel() {
  $$('#editor > .block').forEach(el => el.classList.toggle('bsel', bsel.ids.has(el.dataset.id)));
  if (bsel.bar) { bsel.bar.remove(); bsel.bar = null; }
  if (!hasBlockSel()) return;
  const ro = cur().locked;
  bsel.bar = h('div', { class: 'bsel-bar' },
    h('span', { class: 'bsel-count' }, `${bsel.ids.size} blok dipilih`),
    h('button', { onmousedown: e => e.preventDefault(), onclick: () => copySelectedBlocks(false), html: icon('copy') + 'Salin' }),
    ro ? null : h('button', { onmousedown: e => e.preventDefault(), onclick: () => copySelectedBlocks(true), html: icon('swap') + 'Potong' }),
    ro ? null : h('button', { class: 'danger', onmousedown: e => e.preventDefault(), onclick: deleteSelectedBlocks, html: icon('trash') + 'Hapus' }),
    h('button', { class: 'bsel-x', title: 'Batal (Esc)', onclick: clearBlockSel }, '✕'));
  document.body.append(bsel.bar);
}
function selectedBlocks() { const p = cur(); return p ? p.blocks.filter(b => bsel.ids.has(b.id)) : []; }
function copySelectedBlocks(cut) {
  const blocks = selectedBlocks(); if (!blocks.length) return;
  // execCommand('copy') memicu event copy -> onCopyCut menulis teks + format + data blok.
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { }
  if (!ok && navigator.clipboard) navigator.clipboard.writeText(pageToMd(cur(), blocks).trim());
  afterBlockCopy(cut, blocks.length);
}
function afterBlockCopy(cut, n) {
  if (cut) deleteSelectedBlocks(true);
  else { toast(`${n} blok disalin`); clearBlockSel(); }
}
function deleteSelectedBlocks(fromCut) {
  const p = cur(), blocks = selectedBlocks(); if (!p || !blocks.length || p.locked) return;
  const before = p.blocks.slice();
  // Sub-halaman yang tautannya ikut terhapus dipindahkan ke Sampah (seperti di Notion).
  const trashed = [];
  for (const b of blocks) {
    if (b.type !== 'page') continue;
    const sp = db.pages[b.pageId];
    if (sp && alive(sp.id)) { detach(sp.id); sp.deletedAt = Date.now(); trashed.push(sp.id); }
  }
  p.blocks = p.blocks.filter(b => !bsel.ids.has(b.id));
  ensureBlock(p);
  bsel.ids.clear(); paintBlockSel();
  touch(); renderSidebar(); renderBlocks();
  toast(`${blocks.length} blok ${fromCut === true ? 'dipotong' : 'dihapus'}`, 'Batalkan', () => {
    const pg = db.pages[p.id]; if (!pg) return;
    pg.blocks = before;
    trashed.forEach(id => { const sp = db.pages[id]; if (!sp) return; sp.deletedAt = null; const par = sp.parentId && db.pages[sp.parentId]; (par ? par.children : db.root).push(id); });
    save(); renderSidebar(); if (db.current === pg.id) renderBlocks();
  });
  const first = cur().blocks[0]; if (first) focusBlock(first.id, 'end');
}
function onBlockSelKey(e) {
  if (!hasBlockSel()) return false;
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (k === 'escape') { e.preventDefault(); clearBlockSel(); return true; }
  if (k === 'backspace' || k === 'delete') { e.preventDefault(); deleteSelectedBlocks(); return true; }
  if (mod && (k === 'c' || k === 'x')) { e.preventDefault(); copySelectedBlocks(k === 'x'); return true; }
  if (mod && k === 'a') { e.preventDefault(); return true; }
  if (['control', 'meta', 'shift', 'alt'].includes(k)) return true;
  clearBlockSel(); return false;
}

/* ---------------- Tautan: Tempel sebagai Sebut / Bookmark / Sematkan / URL ---------------- */
const LINK_CHOICES = [['mention', 'Sebut'], ['bookmark', 'Bookmark'], ['embed', 'Sematkan'], ['url', 'URL']];
const linkMenu = { el: null, sel: 0, blockId: null, mid: null, url: '' };
const hostOf = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
const faviconOf = u => { try { const x = new URL(u); return `${x.protocol}//${x.host}/favicon.ico`; } catch (e) { return ''; } };
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
function mentionHtml(href, title, icon) {
  return `<a class="mention" href="${esc(href)}" contenteditable="false">${icon ? `<img class="mention-ic" src="${esc(icon)}" alt="">` : ''}${esc(title)}</a>`;
}

function openLinkMenu(f, blockId, url, mid) {
  closeLinkMenu(false);
  Object.assign(linkMenu, { sel: 0, blockId, mid, url });
  const el = h('div', { class: 'pop menu link-menu' });
  el.append(h('div', { class: 'menu-section' }, 'Tempel sebagai'));
  LINK_CHOICES.forEach(([k, l], i) => {
    const row = h('div', { class: 'menu-item lm-item', 'data-i': i }, h('span', { class: 'mi-label' }, l));
    row.addEventListener('mousedown', e => { e.preventDefault(); applyLinkChoice(k); });
    row.addEventListener('mousemove', () => { if (linkMenu.sel !== i) { linkMenu.sel = i; paintLinkMenu(); } });
    el.append(row);
  });
  document.body.append(el); linkMenu.el = el;
  paintLinkMenu();
  const a = f.querySelector(`a[data-mid="${mid}"]`);
  const r = caretRect() || (a ? a.getBoundingClientRect() : f.getBoundingClientRect());
  place(el, { left: r.right != null ? r.right : r.left, top: r.top, bottom: r.bottom });
}
function paintLinkMenu() { $$('.lm-item', linkMenu.el).forEach((r, i) => r.classList.toggle('sel', i === linkMenu.sel)); }
/* Tutup menu; clean=true: tautan tetap sebagai URL biasa. */
function closeLinkMenu(clean) {
  if (!linkMenu.el) return;
  linkMenu.el.remove(); linkMenu.el = null;
  if (clean) {
    const f = fieldOf(linkMenu.blockId), a = f && f.querySelector(`a[data-mid="${linkMenu.mid}"]`);
    if (a) { a.removeAttribute('data-mid'); fire(f); }
  }
}
function applyLinkChoice(kind) {
  const { blockId, mid, url } = linkMenu;
  closeLinkMenu(false);
  const b = getBlock(blockId), f = fieldOf(blockId), a = f && f.querySelector(`a[data-mid="${mid}"]`);
  if (!b || !f || !a) return;
  if (kind === 'url') { a.removeAttribute('data-mid'); fire(f); return; }
  if (kind === 'mention') {
    const tpl = document.createElement('template');
    tpl.innerHTML = mentionHtml(url, hostOf(url), faviconOf(url));
    const chip = tpl.content.firstChild; chip.dataset.mid = mid;
    a.replaceWith(chip);
    const s = getSelection(), r = document.createRange(); r.setStartAfter(chip); r.collapse(true); s.removeAllRanges(); s.addRange(r);
    fire(f);
    fetchMeta(url).then(m => {
      const ff = fieldOf(blockId), c = ff && ff.querySelector(`a.mention[data-mid="${mid}"]`); if (!c) return;
      const ic = c.querySelector('img');
      if (m.icon && ic) ic.src = m.icon;
      c.lastChild.nodeValue = m.title || hostOf(url);
      c.removeAttribute('data-mid'); fire(ff);
    });
    return;
  }
  // Bookmark / Sematkan: tautan diambil dari teks, lalu dibuat blok sendiri.
  a.remove(); cleanEmpty(f); b.html = f.innerHTML;
  const info = embedInfo(url);
  let nb;
  if (kind === 'embed' && info && info.kind === 'image') nb = B('image', '', { url });
  else nb = B(kind, '', { url });
  const p = cur();
  if (b.type === 'text' && !tidy(b.html)) replaceBlock(b, nb); else insertAfterId(b.id, nb);
  const i = idxOf(nb.id); let next = p.blocks[i + 1];
  if (!next || !TEXT_TYPES.has(next.type)) { next = newBlock(); p.blocks.splice(i + 1, 0, next); }
  touch(); renderBlocks(); focusBlock(next.id, 0);
  if (nb.type === 'bookmark') loadBookmark(nb);
}

/* Ambil judul/deskripsi/gambar tautan lewat server lokal Catatan (browser tidak bisa langsung). */
const metaCache = new Map();
async function fetchMeta(url) {
  if (metaCache.has(url)) return metaCache.get(url);
  const host = hostOf(url);
  let m = { title: host, description: '', image: '', icon: faviconOf(url), site: host };
  if (location.protocol.startsWith('http')) {
    try {
      const r = await fetch('/api/meta?url=' + encodeURIComponent(url));
      if (r.ok) {
        const j = await r.json();
        if (j && !j.error) m = { title: j.title || host, description: j.description || '', image: safeUrl(j.image), icon: safeUrl(j.icon) || m.icon, site: j.site || host };
      }
    } catch (e) { }
  }
  metaCache.set(url, m);
  return m;
}
const bmLoading = new Set();
function loadBookmark(b) {
  if (!b.url || bmLoading.has(b.id)) return;
  bmLoading.add(b.id);
  const pageId = db.current, id = b.id;
  fetchMeta(normUrl(b.url)).then(m => {
    bmLoading.delete(id);
    const pg = db.pages[pageId]; const live = pg && pg.blocks && pg.blocks.find(x => x.id === id);
    if (!live) return;
    live.meta = m; pg.updatedAt = Date.now(); save();
    if (db.current !== pageId) return;
    const el = $(`#editor .block[data-id="${id}"]`);
    if (el) { el.replaceWith(renderBlock(live, 0, pg.locked)); setupSnap(); }
  });
}

/* Penyedia yang bisa disematkan. */
function embedInfo(url) {
  let u; try { u = new URL(normUrl(url)); } catch (e) { return null; }
  const host = u.hostname.replace(/^(www\.|m\.)/, ''), path = u.pathname;
  let m;
  if (/\.(png|jpe?g|gif|webp|svg|avif)$/i.test(path)) return { kind: 'image' };
  if (/\.(mp4|webm|ogg|mov)$/i.test(path)) return { kind: 'video', src: u.href };
  if (host === 'youtube.com' || host === 'music.youtube.com') {
    const id = u.searchParams.get('v') || ((m = path.match(/^\/(shorts|embed|live)\/([\w-]+)/)) && m[2]);
    if (id) return { kind: 'iframe', src: `https://www.youtube.com/embed/${id}`, ratio: path.startsWith('/shorts') ? '9 / 16' : '16 / 9', narrow: path.startsWith('/shorts') };
  }
  if (host === 'youtu.be') { const id = path.slice(1).split('/')[0]; if (id) return { kind: 'iframe', src: `https://www.youtube.com/embed/${id}`, ratio: '16 / 9' }; }
  if (host === 'instagram.com' && (m = path.match(/^\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]+)/))) return { kind: 'iframe', src: `https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/embed`, height: 760, narrow: true };
  if (host === 'tiktok.com' && (m = path.match(/\/video\/(\d+)/))) return { kind: 'iframe', src: `https://www.tiktok.com/embed/v2/${m[1]}`, height: 760, narrow: true };
  if (host === 'vimeo.com' && (m = path.match(/^\/(\d+)/))) return { kind: 'iframe', src: `https://player.vimeo.com/video/${m[1]}`, ratio: '16 / 9' };
  if (host === 'open.spotify.com') return { kind: 'iframe', src: `https://open.spotify.com/embed${path.replace(/^\/intl-[\w-]+/, '')}`, height: /^\/(intl-[\w-]+\/)?track/.test(path) ? 152 : 380 };
  if (host === 'docs.google.com' || host === 'drive.google.com') return { kind: 'iframe', src: u.href.replace(/\/(edit|view)([?#].*)?$/, '/preview'), height: 600 };
  if (host === 'figma.com') return { kind: 'iframe', src: `https://www.figma.com/embed?embed_host=catatan&url=${encodeURIComponent(u.href)}`, height: 450 };
  if (host === 'google.com' && path.startsWith('/maps')) return { kind: 'iframe', src: `https://maps.google.com/maps?q=${encodeURIComponent(u.searchParams.get('q') || decodeURIComponent(path.split('/place/')[1] || '').split('/')[0] || '')}&output=embed`, height: 420 };
  return { kind: 'iframe', src: u.href, height: 500, generic: true };
}

function linkEmpty(b, label) { return h('div', { class: 'img-empty', 'data-act': 'link-set', html: icon('link') + `<span>${label}</span>` }); }
function renderBookmark(b, lock) {
  if (!b.url) return linkEmpty(b, 'Tambahkan tautan bookmark');
  const url = normUrl(b.url), m = b.meta;
  if (!m) setTimeout(() => loadBookmark(b));
  const a = h('a', { class: 'bm', href: url, target: '_blank', rel: 'noopener', title: url });
  const text = h('div', { class: 'bm-text' },
    h('div', { class: 'bm-title' }, m ? (m.title || hostOf(url)) : 'Memuat pratinjau…'),
    m && m.description ? h('div', { class: 'bm-desc' }, m.description) : '',
    h('div', { class: 'bm-url' }, m && m.icon ? h('img', { src: m.icon, alt: '', class: 'bm-ic' }) : '', h('span', {}, url)));
  a.append(text);
  if (m && m.image) a.append(h('div', { class: 'bm-img' }, h('img', { src: m.image, alt: '', loading: 'lazy' })));
  return a;
}
function renderEmbed(b, lock) {
  if (!b.url) return linkEmpty(b, 'Tambahkan tautan untuk disematkan');
  const url = normUrl(b.url), info = embedInfo(url) || { kind: 'iframe', src: url, height: 500, generic: true };
  const wrap = h('div', { class: 'embed-wrap' + (info.narrow ? ' narrow' : '') });
  wrap.append(h('div', { class: 'embed-bar' },
    h('img', { src: faviconOf(url), alt: '', class: 'bm-ic' }), h('span', { class: 'embed-host' }, hostOf(url)), h('span', { class: 'grow' }),
    h('a', { class: 'chip embed-open', href: url, target: '_blank', rel: 'noopener', html: icon('external') + 'Buka' })));
  let media;
  if (info.kind === 'video') media = h('video', { class: 'embed-frame', src: info.src, controls: true, preload: 'metadata' });
  else if (info.kind === 'image') media = h('img', { class: 'embed-frame', src: url, alt: '' });
  else {
    media = h('iframe', {
      class: 'embed-frame', src: info.src, loading: 'lazy', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin',
      allow: 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share',
    });
    if (info.generic) media.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms allow-presentation');
  }
  if (info.ratio) media.style.aspectRatio = info.ratio; else if (info.height) media.style.height = info.height + 'px';
  wrap.append(media);
  if (info.generic) wrap.append(h('div', { class: 'embed-note' }, 'Kalau isinya tidak tampil, situs ini tidak mengizinkan disematkan. Klik "Buka" atau ubah jadi Bookmark.'));
  return wrap;
}
function linkBlockPicker(b, rect) {
  const box = h('div', { class: 'link-pop' });
  const inp = h('input', { class: 'input', placeholder: 'Tempel tautan (https://…)' }); inp.value = b.url || '';
  let ref;
  const ok = () => {
    let v = inp.value.trim(); if (!v) return;
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    ref.close(); b.url = v; delete b.meta; touch(); renderBlocks();
    if (b.type === 'bookmark') loadBookmark(b);
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
  box.append(inp, h('div', { class: 'link-acts' }, h('button', { class: 'btn-primary', onclick: ok }, b.type === 'embed' ? 'Sematkan' : 'Buat bookmark')));
  ref = popover(rect, box);
  setTimeout(() => inp.focus());
}
// Ikon situs/gambar pratinjau yang gagal dimuat disembunyikan.
document.addEventListener('error', e => {
  const t = e.target; if (!t || t.tagName !== 'IMG') return;
  if (t.classList.contains('mention-ic') || t.classList.contains('bm-ic')) t.style.display = 'none';
  else if (t.parentElement && t.parentElement.classList.contains('bm-img')) t.parentElement.remove();
}, true);

/* ---------------- Seleksi teks lintas blok (seret mouse) ----------------
   Tiap blok adalah kolom edit sendiri, dan browser tidak bisa menyorot teks melewati
   batas kolom edit. Saat seretan mouse keluar dari blok awal, semua kolom dibuat
   sementara "tidak bisa diedit" sehingga sorotan bisa melintasi banyak blok. */
const xsel = { active: false, down: null, anchor: null, saved: [] };
const caretFromPoint = (x, y) => {
  if (document.caretRangeFromPoint) return document.caretRangeFromPoint(x, y);
  if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (!p) return null; const r = document.createRange(); r.setStart(p.offsetNode, p.offset); return r; }
  return null;
};
function onXselDown(e) {
  if (e.button !== 0 || e.shiftKey || e.detail > 1) { xsel.down = null; return; }
  const f = e.target.closest && e.target.closest('#editor [data-field="html"], #editor [data-field="code"]');
  if (!f || cur().locked) { xsel.down = null; return; }
  const r = caretFromPoint(e.clientX, e.clientY);
  xsel.down = { block: f.closest('.block'), x: e.clientX, y: e.clientY };
  xsel.anchor = r && f.contains(r.startContainer) ? { node: r.startContainer, off: r.startOffset } : null;
}
function onXselMove(e) {
  const d = xsel.down; if (!d || !(e.buttons & 1)) return;
  if (!xsel.active) {
    const over = document.elementFromPoint(e.clientX, e.clientY);
    const blk = over && over.closest && over.closest('#editor > .block');
    if (!blk || blk === d.block || !xsel.anchor) return;
    enterXsel();
  }
  const pos = caretFromPoint(e.clientX, e.clientY);
  const ed = $('#editor');
  if (pos && ed && ed.contains(pos.startContainer) && xsel.anchor.node.isConnected) {
    getSelection().setBaseAndExtent(xsel.anchor.node, xsel.anchor.off, pos.startContainer, pos.startOffset);
  }
}
function onXselUp(e) {
  if (xsel.down && e && e.clientX != null) onXselMove({ clientX: e.clientX, clientY: e.clientY, buttons: 1 }); // posisi akhir saat mouse dilepas
  xsel.down = null;
  if (!xsel.active) return;
  const r = xselRange();
  if (!r) { exitXsel(false); return; }
  // Seleksi berakhir di satu baris saja: kembali ke mode edit biasa.
  const f1 = fieldOfNode(r.startContainer), f2 = fieldOfNode(r.endContainer);
  if (f1 && f1 === f2) exitXsel(true);
}
function enterXsel() {
  xsel.active = true;
  closeSlash(); hideToolbar(); clearBlockSel();
  xsel.saved = $$('#editor [contenteditable]').map(el => [el, el.getAttribute('contenteditable')]);
  xsel.saved.forEach(([el]) => el.setAttribute('contenteditable', 'false'));
  $('#editor').classList.add('xsel');
}
function exitXsel(keepSelection) {
  if (!xsel.active) return;
  const s = getSelection();
  const keep = keepSelection && s.rangeCount ? s.getRangeAt(0).cloneRange() : null;
  xsel.saved.forEach(([el, v]) => { if (el.isConnected) el.setAttribute('contenteditable', v); });
  xsel.saved = []; xsel.active = false;
  const ed = $('#editor'); if (ed) ed.classList.remove('xsel');
  if (keep) { const f = fieldOfNode(keep.startContainer); if (f) { f.focus({ preventScroll: true }); s.removeAllRanges(); s.addRange(keep); } }
}
const fieldOfNode = n => { const el = n && (n.nodeType === 1 ? n : n.parentElement); return el && el.closest ? el.closest('#editor [data-field]') : null; };
function xselRange() {
  const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return null;
  const r = s.getRangeAt(0), ed = $('#editor');
  return ed && ed.contains(r.startContainer) && ed.contains(r.endContainer) ? r : null;
}
/* Potongan isi kolom f di dalam range r (sebagai HTML, atau teks untuk blok kode). */
function fieldPart(f, r, which) {
  const part = document.createRange(); part.selectNodeContents(f);
  if (which === 'sel') {
    if (f.contains(r.startContainer)) part.setStart(r.startContainer, r.startOffset);
    if (f.contains(r.endContainer)) part.setEnd(r.endContainer, r.endOffset);
  } else if (which === 'before') {
    // Awal seleksi di luar kolom ini (mis. di isi toggle): seluruh kolom tetap dipertahankan.
    if (f.contains(r.startContainer)) part.setEnd(r.startContainer, r.startOffset);
  } else {
    if (!f.contains(r.endContainer)) return ''; // akhir seleksi melewati kolom ini
    part.setStart(r.endContainer, r.endOffset);
  }
  const d = document.createElement('div'); d.append(part.cloneContents());
  return f.dataset.field === 'code' ? d.textContent : tidy(d.innerHTML);
}
function rangeBlockSpan(r) {
  const p = cur();
  const bs = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
  const be = r.endContainer.nodeType === 1 ? r.endContainer : r.endContainer.parentElement;
  const s = bs.closest('#editor > .block'), e = be.closest('#editor > .block');
  if (!s || !e) return null;
  const i = idxOf(s.dataset.id), j = idxOf(e.dataset.id);
  return i < 0 || j < 0 ? null : { i, j, p };
}
function blocksFromRange(r) {
  const span = rangeBlockSpan(r); if (!span) return [];
  const out = [];
  for (let k = span.i; k <= span.j; k++) {
    const b = JSON.parse(JSON.stringify(span.p.blocks[k]));
    const f = fieldOf(b.id);
    if (f && (k === span.i || k === span.j)) {
      b.html = fieldPart(f, r, 'sel');
      if (!b.html && b.type !== 'code') continue;
    }
    out.push(b);
  }
  return out;
}
/* Hapus bagian yang disorot; baris awal & akhir digabung. Mengembalikan posisi kursor. */
function deleteCrossSelection() {
  const r = xselRange(); if (!r) { exitXsel(false); return null; }
  const span = rangeBlockSpan(r); if (!span) { exitXsel(false); return null; }
  const { i, j, p } = span;
  const first = p.blocks[i], last = p.blocks[j];
  const f1 = fieldOf(first.id), f2 = fieldOf(last.id);
  let caret;
  if (f1) {
    const before = fieldPart(f1, r, 'before');
    const after = f2 ? fieldPart(f2, r, 'after') : '';
    const merged = first.type === 'code' ? before + (f2 ? htmlToText(after) : '') : before + (f2 && last.type === 'code' ? esc(after) : after);
    first.html = merged;
    p.blocks.splice(i + 1, j - i);
    caret = { id: first.id, pos: first.type === 'code' ? before.length : tmp(before).textContent.length };
  } else {
    // Seleksi dimulai di blok non-teks (gambar/tabel): hapus blok yang tercakup, sisakan ekor baris akhir.
    const after = f2 ? fieldPart(f2, r, 'after') : '';
    if (f2) { last.html = after; p.blocks.splice(i, j - i); caret = { id: last.id, pos: 0 }; }
    else { p.blocks.splice(i, j - i + 1); }
  }
  ensureBlock(p);
  getSelection().removeAllRanges();
  touch(); renderBlocks();
  if (caret) focusBlock(caret.id, caret.pos); else if (p.blocks[Math.max(0, i - 1)]) focusBlock(p.blocks[Math.max(0, i - 1)].id, 'end');
  return caret;
}
function onXselKey(e) {
  if (!xsel.active) return false;
  const mod = e.ctrlKey || e.metaKey, k = e.key;
  if (['Control', 'Meta', 'Shift', 'Alt'].includes(k)) return true;
  if (mod && (k.toLowerCase() === 'c' || k.toLowerCase() === 'x')) return true; // ditangani event copy/cut
  if (mod && k.toLowerCase() === 'a') { e.preventDefault(); exitXsel(false); selectAllBlocks(); return true; }
  if (k === 'Backspace' || k === 'Delete') { e.preventDefault(); deleteCrossSelection(); return true; }
  if (k === 'Enter') { e.preventDefault(); deleteCrossSelection(); return true; }
  if (!mod && !e.altKey && k.length === 1) {
    e.preventDefault();
    const c = deleteCrossSelection();
    if (c) document.execCommand('insertText', false, k);
    return true;
  }
  if (k === 'Escape' || k.startsWith('Arrow')) {
    e.preventDefault();
    const s = getSelection(); const fn = s.focusNode, fo = s.focusOffset;
    exitXsel(false);
    const f = fieldOfNode(fn);
    if (f) { f.focus({ preventScroll: true }); s.collapse(fn, fo); }
    return true;
  }
  return false;
}

/* ---------------- Pintasan markdown ---------------- */
const MD = [['### ', 'h3'], ['## ', 'h2'], ['# ', 'h1'], ['- ', 'bullet'], ['* ', 'bullet'], ['+ ', 'bullet'], ['1. ', 'number'], ['1) ', 'number'], ['[] ', 'todo'], ['[ ] ', 'todo'], ['> ', 'toggle'], ['" ', 'quote'], ['| ', 'quote']];
function handleMarkdown(f, b, e) {
  if (e.inputType !== 'insertText' || b.type !== 'text') return false;
  const txt = f.textContent.replace(/\u00a0/g, ' '), off = caretOffset(f);
  for (const [pre, type] of MD) {
    if (off === pre.length && txt.startsWith(pre)) {
      deleteTextRange(f, 0, pre.length); b.html = tidy(f.innerHTML);
      convertType(b, type); touch(); renderBlocks(); focusBlock(b.id, 0); return true;
    }
  }
  if (off === 3 && (txt === '---' || txt === '***')) {
    b.html = ''; convertType(b, 'divider');
    const nb = newBlock(); insertAfterId(b.id, nb); touch(); renderBlocks(); focusBlock(nb.id, 0); return true;
  }
  if (off === 3 && txt.startsWith('```')) {
    deleteTextRange(f, 0, 3); b.html = tidy(f.innerHTML); convertType(b, 'code'); touch(); renderBlocks(); focusBlock(b.id, 'end'); return true;
  }
  return false;
}

/* ---------------- Menu garis miring (/) ---------------- */
const slash = { open: false };
function openSlash(field, b, start) {
  closeSlash();
  Object.assign(slash, { open: true, blockId: b.id, start, field, sel: 0, q: '', miss: 0 });
  slash.el = h('div', { class: 'pop slash-menu' });
  document.body.append(slash.el);
  filterSlash('');
  const r = caretRect() || field.getBoundingClientRect();
  place(slash.el, r);
}
function closeSlash() { if (slash.el) slash.el.remove(); slash.el = null; slash.open = false; }
function filterSlash(q) {
  const ql = q.toLowerCase().trim();
  if (q !== slash.q) slash.sel = 0;
  slash.q = q;
  slash.items = SLASH.filter(it => !ql || it.name.toLowerCase().includes(ql) || it.kw.includes(ql));
  const m = slash.el; m.innerHTML = '';
  if (!slash.items.length) { m.append(h('div', { class: 'menu-empty' }, 'Tidak ada hasil')); slash.miss++; if (slash.miss > 3) closeSlash(); return; }
  slash.miss = 0;
  let g = null;
  slash.items.forEach((it, i) => {
    if (it.group !== g) { g = it.group; m.append(h('div', { class: 'menu-section' }, g)); }
    const row = h('div', { class: 'slash-item' + (i === slash.sel ? ' sel' : '') });
    row.innerHTML = `<div class="slash-ico">${it.ico}</div><div class="slash-txt"><div class="slash-name">${it.name}</div><div class="slash-desc">${it.desc}</div></div>`;
    row.addEventListener('mousedown', e => { e.preventDefault(); applySlash(i); });
    row.addEventListener('mousemove', () => { if (slash.sel !== i) { slash.sel = i; highlightSlash(false); } });
    m.append(row);
  });
}
function highlightSlash(scroll = true) {
  const rows = $$('.slash-item', slash.el);
  rows.forEach((r, i) => r.classList.toggle('sel', i === slash.sel));
  if (scroll && rows[slash.sel]) rows[slash.sel].scrollIntoView({ block: 'nearest' });
}
function handleSlashInput(f, b, e) {
  if (e.inputType === 'insertText' && e.data === '/') {
    const off = caretOffset(f);
    const before = f.textContent.slice(off - 2, off - 1);
    if (off === 1 || /\s/.test(before)) { openSlash(f, b, off - 1); return; }
  }
  if (!slash.open) return;
  if (slash.blockId !== b.id) { closeSlash(); return; }
  const off = caretOffset(f), txt = f.textContent;
  if (off <= slash.start || txt[slash.start] !== '/') { closeSlash(); return; }
  const q = txt.slice(slash.start + 1, off);
  if (q.length > 24 || /\s\s/.test(q)) { closeSlash(); return; }
  filterSlash(q);
}
function applySlash(i) {
  const it = slash.items[i]; if (!it) return;
  const b = getBlock(slash.blockId), f = slash.field;
  if (b && f && f.isConnected) {
    deleteTextRange(f, slash.start, Math.min(f.textContent.length, slash.start + 1 + slash.q.length));
    b.html = tidy(f.innerHTML);
  }
  closeSlash();
  if (b) runCommand(it.type, b);
}

/* ---------------- Popover & menu ---------------- */
let popStack = [];
function place(m, r) {
  const W = innerWidth, H = innerHeight, mw = m.offsetWidth, mh = m.offsetHeight;
  let left = Math.max(8, Math.min(r.left, W - mw - 8));
  let top = r.bottom + 6;
  if (top + mh > H - 8 && r.top - mh - 6 > 8) top = r.top - mh - 6;
  top = Math.max(8, Math.min(top, H - mh - 8));
  m.style.left = left + 'px'; m.style.top = top + 'px';
}
function popover(rect, content, { cls = '', onClose } = {}) {
  closePops();
  const back = h('div', { class: 'pop-back' }), pop = h('div', { class: 'pop ' + cls });
  pop.append(content); back.append(pop); document.body.append(back);
  back.addEventListener('mousedown', e => { if (e.target === back) close(); });
  place(pop, rect);
  let closed = false;
  function close() { if (closed) return; closed = true; back.remove(); popStack = popStack.filter(x => x !== close); onClose && onClose(); }
  popStack.push(close);
  return { el: pop, close };
}
function closePops() { [...popStack].forEach(c => c()); }

function menuRow(it, done) {
  const row = h('button', { class: 'menu-item' + (it.danger ? ' danger' : '') });
  const ic = it.icHtml || (it.ic ? icon(it.ic) : '');
  row.innerHTML = `<span class="mi-ic">${ic}</span><span class="mi-label">${esc(it.label)}</span>${it.hint ? `<span class="mi-hint">${esc(it.hint)}</span>` : ''}${it.check ? `<span class="mi-check">${icon('check')}</span>` : ''}`;
  row.addEventListener('click', () => { done(); it.action && it.action(); });
  return row;
}
function menu(rect, items, opts = {}) {
  const box = h('div', { class: 'menu' + (opts.cls ? ' ' + opts.cls : '') });
  let ref;
  for (const it of items) {
    if (!it) continue;
    if (it === 'sep') { box.append(h('div', { class: 'menu-sep' })); continue; }
    if (it.section) { box.append(h('div', { class: 'menu-section' }, it.section)); continue; }
    if (it.note) { box.append(h('div', { class: 'menu-note', html: it.note })); continue; }
    if (it.el) { box.append(it.el); continue; }
    box.append(menuRow(it, () => ref.close()));
  }
  ref = popover(rect, box, opts);
  return ref;
}

function pageContextMenu(id, rect) {
  const p = db.pages[id];
  menu(rect, [
    { ic: p.favorite ? 'starFill' : 'star', label: p.favorite ? 'Hapus dari Favorit' : 'Tambahkan ke Favorit', action: () => { p.favorite = !p.favorite; save(); renderSidebar(); renderTopbar(); } },
    { ic: 'copy', label: 'Duplikat', action: () => duplicateAndInsert(id) },
    { ic: 'edit', label: 'Ganti nama', action: () => renamePopover(id, rect) },
    { ic: 'plus', label: 'Tambah sub-halaman', action: () => { const np = addPage(id); go(np.id); focusTitle(); } },
    'sep',
    { ic: 'trash', label: 'Pindahkan ke Sampah', danger: true, action: () => trashPage(id) },
    'sep',
    { note: `Terakhir diedit ${ago(p.updatedAt)}` },
  ]);
}

function inputPopover(rect, value, placeholder, onCommit) {
  const box = h('div', { class: 'rename-pop' });
  const inp = h('input', { class: 'input', placeholder }); inp.value = value || '';
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ref.close(); } });
  box.append(inp);
  const ref = popover(rect, box, { onClose: () => onCommit(inp.value) });
  setTimeout(() => { inp.focus(); inp.select(); });
}
function renamePopover(id, rect) {
  const p = db.pages[id];
  const box = h('div', { class: 'rename-pop' });
  const ib = h('button', { class: 'icon-btn rn-ic', title: 'Ganti ikon', html: p.icon ? `<span class="emo">${esc(p.icon)}</span>` : icon('doc') });
  const inp = h('input', { class: 'input', placeholder: 'Tanpa Judul' }); inp.value = p.title;
  ib.addEventListener('click', () => { const r = ib.getBoundingClientRect(); ref.close(); emojiPicker(r, em => { p.icon = em; touch(); renderAll(); }); });
  inp.addEventListener('input', () => {
    p.title = inp.value; p.updatedAt = Date.now(); save(); refreshTitles(p);
    if (p.id === db.current) { const t = $('.page-title'); if (t) t.textContent = p.title; }
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ref.close(); } });
  box.append(ib, inp);
  const ref = popover(rect, box, { onClose: () => { renderSidebar(); renderTopbar(); } });
  setTimeout(() => { inp.focus(); inp.select(); });
}

function blockMenu(b, rect) {
  menu(rect, [
    { ic: 'trash', label: 'Hapus', danger: true, action: () => deleteBlock(b.id) },
    { ic: 'copy', label: 'Duplikat', hint: 'Ctrl+D', action: () => duplicateBlock(b.id) },
    TEXT_TYPES.has(b.type) && { ic: 'swap', label: 'Ubah jadi', action: () => turnIntoMenu(b, rect) },
    b.type !== 'divider' && { ic: 'palette', label: 'Warna', action: () => colorMenu(b, rect) },
    'sep',
    { ic: 'up', label: 'Pindah ke atas', hint: 'Ctrl+Shift+↑', action: () => moveBlock(b.id, -1) },
    { ic: 'down', label: 'Pindah ke bawah', hint: 'Ctrl+Shift+↓', action: () => moveBlock(b.id, 1) },
    (b.type === 'bookmark' || b.type === 'embed') && b.url && 'sep',
    (b.type === 'bookmark' || b.type === 'embed') && b.url && { ic: 'external', label: 'Buka tautan', action: () => window.open(normUrl(b.url), '_blank', 'noopener') },
    (b.type === 'bookmark' || b.type === 'embed') && { ic: 'link', label: 'Ganti tautan', action: () => linkBlockPicker(b, rect) },
    b.type === 'bookmark' && b.url && { ic: 'restore', label: 'Muat ulang pratinjau', action: () => { metaCache.delete(b.url); delete b.meta; loadBookmark(b); } },
    b.type === 'page' && 'sep',
    b.type === 'page' && { ic: 'doc', label: 'Buka halaman', action: () => go(b.pageId) },
  ]);
}
function turnIntoMenu(b, rect) {
  if (!b || !TEXT_TYPES.has(b.type)) return;
  menu(rect, [{ section: 'Ubah jadi' }, ...TURN.map(([t, l, ic]) => ({
    icHtml: `<span class="mini-ico">${ic}</span>`, label: l, check: b.type === t,
    action: () => { convertType(b, t); touch(); renderBlocks(); focusBlock(b.id, 'end'); },
  }))]);
}
function colorMenu(b, rect) {
  const c = b.color || 'default';
  menu(rect, [
    { section: 'Warna teks' },
    ...COLORS.map(([k, l]) => ({ icHtml: `<span class="swatch c-${k}">A</span>`, label: l, check: c === k, action: () => { b.color = k === 'default' ? '' : k; touch(); renderBlocks(); } })),
    { section: 'Warna latar' },
    ...COLORS.filter(([k]) => k !== 'default').map(([k, l]) => ({ icHtml: `<span class="swatch bg-${k}">A</span>`, label: 'Latar ' + l.toLowerCase(), check: c === k + '_bg', action: () => { b.color = k + '_bg'; touch(); renderBlocks(); } })),
  ]);
}

function emojiPicker(rect, cb, { allowRemove = true } = {}) {
  const box = h('div', { class: 'emoji-pick' });
  let ref;
  const pick = em => { ref.close(); cb(em); };
  const top = h('div', { class: 'ep-top' }, h('span', { class: 'ep-tab' }, 'Emoji'), h('span', { class: 'grow' }),
    h('button', { class: 'chip', onclick: () => pick(randomEmoji()) }, '🎲 Acak'),
    allowRemove ? h('button', { class: 'chip', onclick: () => pick('') }, 'Hapus') : null);
  const custom = h('input', { class: 'input', placeholder: 'Ketik/tempel emoji lain lalu Enter…' });
  custom.addEventListener('keydown', e => { if (e.key === 'Enter' && custom.value.trim()) pick([...custom.value.trim()].slice(0, 2).join('')); });
  const grid = h('div', { class: 'ep-grid' });
  for (const [cat, str] of Object.entries(EMOJI)) {
    grid.append(h('div', { class: 'ep-cat' }, cat));
    const row = h('div', { class: 'ep-row' });
    str.split(/\s+/).filter(Boolean).forEach(em => row.append(h('button', { class: 'ep-e', onclick: () => pick(em) }, em)));
    grid.append(row);
  }
  box.append(top, custom, grid);
  ref = popover(rect, box);
}

function tabsUI(tabs, body, views, extra) {
  const show = k => {
    $$('.tab', tabs).forEach(t => t.classList.toggle('on', t.dataset.k === k));
    body.innerHTML = ''; body.append(...views[k]().filter(Boolean));
  };
  Object.keys(views).forEach(k => tabs.append(h('button', { class: 'tab', 'data-k': k, onclick: () => show(k) }, k)));
  if (extra) tabs.append(h('span', { class: 'grow' }), extra);
  show(Object.keys(views)[0]);
}
function fileToDataURL(file, max = 1600) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => {
      if (/gif|svg/.test(file.type)) { res(fr.result); return; }
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/webp', .85));
      };
      img.onerror = () => res(fr.result);
      img.src = fr.result;
    };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}
function uploadView(onUrl, label) {
  const inp = h('input', { type: 'file', accept: 'image/*', hidden: true });
  inp.addEventListener('change', async () => { const f = inp.files[0]; if (f) onUrl(await fileToDataURL(f)); });
  return [inp, h('button', { class: 'upload-btn', onclick: () => inp.click() }, label), h('div', { class: 'hint' }, 'Gambar dikompres otomatis dan disimpan di browser ini.')];
}
function linkView(onUrl, placeholder, btn) {
  const inp = h('input', { class: 'input', placeholder });
  const ok = () => { const v = inp.value.trim(); if (v) onUrl(v); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
  setTimeout(() => inp.focus());
  return [inp, h('button', { class: 'btn-primary wide', onclick: ok }, btn), h('div', { class: 'hint' }, 'Bisa untuk gambar apa pun dari web.')];
}
function coverPicker(rect) {
  const p = cur(); let ref;
  const set = c => { p.cover = c; touch(); renderPage(); };
  const box = h('div', { class: 'cover-pick' }), tabs = h('div', { class: 'tabs' }), body = h('div', { class: 'tab-body' });
  tabsUI(tabs, body, {
    'Galeri': () => { const g = h('div', { class: 'cover-grid' }); COVERS.forEach(c => { const sw = h('div', { class: 'cover-sw', onclick: () => set(c) }); sw.style.background = c; g.append(sw); }); return [g]; },
    'Unggah': () => uploadView(u => { ref.close(); set('img:' + u); }, 'Unggah file'),
    'Tautan': () => linkView(u => { ref.close(); set('img:' + u); }, 'Tempel tautan gambar…', 'Kirim'),
  }, h('button', { class: 'chip', onclick: () => { ref.close(); set(''); } }, 'Hapus'));
  box.append(tabs, body);
  ref = popover(rect, box);
}
function imagePicker(b, rect) {
  let ref;
  const set = u => { ref.close(); b.url = u; touch(); renderBlocks(); };
  const box = h('div', { class: 'cover-pick img-pick' }), tabs = h('div', { class: 'tabs' }), body = h('div', { class: 'tab-body' });
  tabsUI(tabs, body, {
    'Unggah': () => uploadView(set, 'Pilih file gambar'),
    'Tautan': () => linkView(set, 'Tempel tautan gambar…', 'Sematkan gambar'),
  });
  box.append(tabs, body);
  ref = popover(rect, box);
}

function pageMenu(rect) {
  const p = cur(); if (!p) return;
  const box = h('div', { class: 'menu page-menu' });
  let ref;
  const fonts = h('div', { class: 'font-row' });
  [['sans', 'Default'], ['serif', 'Serif'], ['mono', 'Mono']].forEach(([k, l]) => {
    const b = h('button', { class: 'font-opt' + (p.font === k ? ' on' : ''), html: `<span class="fo-s font-${k}">Ag</span><span class="fo-l">${l}</span>` });
    b.addEventListener('click', () => { p.font = k; touch(); renderPage(); $$('.font-opt', box).forEach(x => x.classList.remove('on')); b.classList.add('on'); });
    fonts.append(b);
  });
  const sw = (label, key) => {
    const row = h('button', { class: 'menu-item', html: `<span class="mi-label">${label}</span><span class="switch${p[key] ? ' on' : ''}"></span>` });
    row.addEventListener('click', () => { p[key] = !p[key]; touch(); renderPage(); renderTopbar(); row.querySelector('.switch').classList.toggle('on', !!p[key]); });
    return row;
  };
  // Warna halaman: Kuning (bawaan, #FAF0B2), Terang (putih), Gelap.
  const colorsRow = h('div', { class: 'font-row pgc-row' });
  [['', 'Kuning'], ['light', 'Terang'], ['dark', 'Gelap']].forEach(([k, l]) => {
    const b = h('button', { class: 'font-opt pgc-opt' + ((db.pageColor || '') === k ? ' on' : ''), html: `<span class="pgc-sw pgc-${k || 'yellow'}">Aa</span><span class="fo-l">${l}</span>` });
    b.addEventListener('click', () => {
      setPageColor(k);
      $$('.pgc-opt', box).forEach(x => x.classList.remove('on')); b.classList.add('on');
    });
    colorsRow.append(b);
  });
  box.append(h('div', { class: 'menu-section' }, 'Gaya'), fonts, h('div', { class: 'menu-section' }, 'Warna halaman (semua halaman)'), colorsRow, h('div', { class: 'menu-sep' }), sw('Teks kecil', 'small'), sw('Lebar penuh', 'full'), sw('Kertas bergaris', 'lined'), sw('Hanya baca (kunci edit)', 'locked'), h('div', { class: 'menu-sep' }));
  const done = () => ref.close();
  const sealed = isSealed(p);
  const pwItems = !p.secure
    ? [{ ic: 'lock', label: 'Kunci dengan kata sandi', action: () => askSetPassword(p, rect) }]
    : sealed ? []
      : [{ ic: 'lock', label: 'Kunci sekarang', action: () => lockPage(p.id) },
        { ic: 'edit', label: 'Ubah kata sandi', action: () => askChangePassword(p, rect) },
        { ic: 'unlock', label: 'Hapus kata sandi', action: () => askRemovePassword(p, rect) }];
  [
    ...pwItems,
    pwItems.length && 'sep',
    { ic: p.favorite ? 'starFill' : 'star', label: p.favorite ? 'Hapus dari Favorit' : 'Tambahkan ke Favorit', action: () => { p.favorite = !p.favorite; save(); renderSidebar(); renderTopbar(); } },
    { ic: 'copy', label: 'Duplikat halaman', action: () => duplicateAndInsert(p.id) },
    !sealed && { ic: 'download', label: 'Ekspor sebagai Markdown', action: () => { download(safeName(pTitle(p)) + '.md', pageToMd(p), 'text/markdown'); toast('Markdown diunduh'); } },
    { ic: 'trash', label: 'Pindahkan ke Sampah', danger: true, action: () => trashPage(p.id) },
  ].forEach(it => { if (!it) return; box.append(it === 'sep' ? h('div', { class: 'menu-sep' }) : menuRow(it, done)); });
  box.append(h('div', { class: 'menu-sep' }), h('div', { class: 'menu-note', html: `${p.secure ? '🔒 Isi halaman dienkripsi<br>' : ''}Jumlah kata: ${sealed ? '—' : wordCount(p)}<br>Terakhir diedit ${ago(p.updatedAt)}<br>Dibuat ${fmtDate(p.createdAt)}` }));
  ref = popover(rect, box);
}

function workspaceMenu(rect) {
  const th = db.theme;
  const count = Object.values(db.pages).filter(p => alive(p.id)).length;
  menu(rect, [
    { note: `<span class="wm-brand"><img src="inote.png?v=2" alt=""><b>iNOTE</b></span><b style="color:var(--text);font-size:14px">${esc(db.workspace)}</b><br>${count} halaman · tersimpan di browser ini<br><span class="wm-credit">iNOTE <b>v${APP_VERSION}</b> (${APP_VERSION_DATE})<br>Created by <b>Ibad.Surachman</b></span>` },
    'sep',
    { ic: 'edit', label: 'Ganti nama ruang kerja', action: () => inputPopover(rect, db.workspace, 'Nama ruang kerja', v => { if (v.trim()) { db.workspace = v.trim(); save(); renderSidebar(); } }) },
    { section: 'Tema' },
    { ic: 'sun', label: 'Terang', check: th === 'light', action: () => setTheme('light') },
    { ic: 'moon', label: 'Gelap', check: th === 'dark', action: () => setTheme('dark') },
    { ic: 'monitor', label: 'Ikuti sistem', check: th === 'system', action: () => setTheme('system') },
    { section: 'Warna halaman (semua halaman)' },
    { icHtml: '<span class="swatch pgc-yellow"></span>', label: 'Kuning', check: !db.pageColor, action: () => setPageColor('') },
    { icHtml: '<span class="swatch pgc-light"></span>', label: 'Terang', check: db.pageColor === 'light', action: () => setPageColor('light') },
    { icHtml: '<span class="swatch pgc-dark"></span>', label: 'Gelap', check: db.pageColor === 'dark', action: () => setPageColor('dark') },
    'sep',
    { ic: 'download', label: 'Ekspor cadangan (.json)', action: exportBackup },
    { ic: 'upload', label: 'Impor cadangan', action: importBackup },
    'sep',
    { ic: 'trash', label: 'Hapus semua data', danger: true, action: resetAll },
  ]);
}

function templatesMenu(rect) {
  menu(rect, [
    { section: 'Buat halaman dari templat' },
    ...TEMPLATES.map(t => ({ icHtml: `<span class="emo" style="font-size:16px">${t.icon}</span>`, label: t.label, action: () => { const p = addPage(null); applyTemplate(p, t); go(p.id); } })),
  ]);
}

function openTrash(rect) {
  const box = h('div', { class: 'trash' });
  const inp = h('input', { class: 'input', placeholder: 'Cari halaman di Sampah' });
  const list = h('div', { class: 'trash-list' });
  box.append(inp, list, h('div', { class: 'trash-foot' }, 'Halaman di Sampah bisa dipulihkan kapan saja, atau dihapus permanen.'));
  const draw = () => {
    const q = inp.value.toLowerCase();
    const items = Object.values(db.pages).filter(p => p.deletedAt && pTitle(p).toLowerCase().includes(q)).sort((a, b) => b.deletedAt - a.deletedAt);
    list.innerHTML = '';
    if (!items.length) { list.append(h('div', { class: 'trash-empty', html: `${icon('trash')}<div>Tidak ada halaman di Sampah</div>` })); return; }
    items.forEach(p => {
      const row = h('div', { class: 'trash-row', html: `${iconHtml(p, 'tr-ic')}<div class="tr-main"><div class="tr-title">${esc(pTitle(p))}</div><div class="tr-sub">Dihapus ${ago(p.deletedAt)}</div></div>` });
      row.append(
        h('button', { class: 'icon-btn', title: 'Pulihkan', html: icon('restore'), onclick: () => { restorePage(p.id); draw(); toast('Halaman dipulihkan'); } }),
        h('button', { class: 'icon-btn', title: 'Hapus permanen', html: icon('trash'), onclick: () => { if (confirm(`Hapus permanen "${pTitle(p)}"?\nTindakan ini tidak bisa dibatalkan.`)) { deleteForever(p.id); draw(); } } }),
      );
      list.append(row);
    });
  };
  inp.addEventListener('input', draw); draw();
  popover(rect, box);
  setTimeout(() => inp.focus());
}

/* ---------------- Pencarian ---------------- */
function hl(t, q) {
  if (!q) return esc(t);
  const i = t.toLowerCase().indexOf(q); if (i < 0) return esc(t);
  return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
}
function openSearch() {
  closePops(); closeSlash();
  const back = h('div', { class: 'modal-back' }), m = h('div', { class: 'modal' });
  const inp = h('input', { class: 'search-input', placeholder: `Cari di ${db.workspace}…` });
  const head = h('div', { class: 'search-head', html: icon('search') }); head.append(inp);
  const list = h('div', { class: 'search-list' });
  m.append(head, list, h('div', { class: 'search-foot', html: '<span><kbd>↑</kbd><kbd>↓</kbd> pilih</span><span><kbd>Enter</kbd> buka</span><span><kbd>Esc</kbd> tutup</span>' }));
  back.append(m); document.body.append(back);
  let res = [], sel = 0, closed = false;
  const close = () => { if (closed) return; closed = true; back.remove(); popStack = popStack.filter(x => x !== close); };
  popStack.push(close);
  back.addEventListener('mousedown', e => { if (e.target === back) close(); });
  const open = r => { close(); go(r.p.id); };
  function run() {
    const q = inp.value.trim().toLowerCase();
    const pages = Object.values(db.pages).filter(p => alive(p.id));
    if (!q) res = pages.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 12).map(p => ({ p }));
    else {
      res = [];
      for (const p of pages) {
        const body = pageText(p), bi = body.toLowerCase().indexOf(q);
        const snip = bi >= 0 ? (bi > 30 ? '…' : '') + body.slice(Math.max(0, bi - 30), bi + q.length + 70) : '';
        if (pTitle(p).toLowerCase().includes(q)) res.push({ p, score: 2, snip });
        else if (bi >= 0) res.push({ p, score: 1, snip });
      }
      res.sort((a, b) => b.score - a.score || b.p.updatedAt - a.p.updatedAt);
    }
    sel = 0; draw(q);
  }
  function draw(q) {
    list.innerHTML = '';
    list.append(h('div', { class: 'menu-section' }, q ? 'Hasil pencarian' : 'Terakhir diedit'));
    if (!res.length) { list.append(h('div', { class: 'search-empty' }, 'Tidak ada hasil')); return; }
    res.forEach((r, i) => {
      const path = ancestors(r.p.id).map(pTitle).join(' / ');
      const row = h('div', { class: 'search-row' + (i === sel ? ' sel' : '') });
      row.innerHTML = `${iconHtml(r.p, 'sr-ic')}<div class="sr-main"><div class="sr-title">${hl(pTitle(r.p), q)}${path ? `<span class="sr-path">— ${esc(path)}</span>` : ''}</div>${r.snip ? `<div class="sr-snip">${hl(r.snip, q)}</div>` : ''}</div><span class="sr-time">${ago(r.p.updatedAt)}</span>`;
      row.addEventListener('click', () => open(r));
      row.addEventListener('mousemove', () => { if (sel !== i) { sel = i; mark(); } });
      list.append(row);
    });
  }
  function mark() { const rows = $$('.search-row', list); rows.forEach((r, i) => r.classList.toggle('sel', i === sel)); rows[sel] && rows[sel].scrollIntoView({ block: 'nearest' }); }
  inp.addEventListener('input', run);
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(res.length - 1, sel + 1); mark(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
    else if (e.key === 'Enter' && res[sel]) { e.preventDefault(); open(res[sel]); }
  });
  run(); inp.focus();
}

/* ---------------- Toolbar seleksi teks ---------------- */
const tbState = {};
let toolbar;
function buildToolbar() {
  const t = h('div', { class: 'pop sel-toolbar', hidden: true });
  t.addEventListener('mousedown', e => e.preventDefault());
  const btn = (html, title, fn, cls = '') => { const b = h('button', { class: 'stb ' + cls, title, html }); b.addEventListener('click', fn); return b; };
  const exec = cmd => () => { document.execCommand(cmd); setTimeout(updateToolbar); };
  t.append(
    btn('Ubah jadi ' + icon('chevDown', 'tiny'), 'Ubah jenis blok', e => { const bEl = tbState.field && tbState.field.closest('.block'); if (bEl) turnIntoMenu(getBlock(bEl.dataset.id), e.currentTarget.getBoundingClientRect()); }, 'stb-turn'),
    h('span', { class: 'stb-sep stb-turn' }),
    btn('<b>B</b>', 'Tebal (Ctrl+B)', exec('bold'), 'stb-bold'),
    btn('<i style="font-family:Georgia,serif">i</i>', 'Miring (Ctrl+I)', exec('italic'), 'stb-italic'),
    btn('<u>U</u>', 'Garis bawah (Ctrl+U)', exec('underline'), 'stb-underline'),
    btn('<s>S</s>', 'Coret', exec('strikeThrough'), 'stb-strikeThrough'),
    btn('&lt;/&gt;', 'Kode sebaris', toggleInlineCode),
    btn(icon('link'), 'Tautan', e => linkPopover(e.currentTarget.getBoundingClientRect())),
    h('span', { class: 'stb-sep' }),
    btn('<span class="stb-a">A</span>' + icon('chevDown', 'tiny'), 'Warna teks & latar', e => colorInlineMenu(e.currentTarget.getBoundingClientRect())),
  );
  document.body.append(t);
  return t;
}
function hideToolbar() { if (toolbar) toolbar.hidden = true; }
function updateToolbar() {
  const s = getSelection();
  if (!s.rangeCount || s.isCollapsed || slash.open) { hideToolbar(); return; }
  const r = s.getRangeAt(0), n = r.commonAncestorContainer;
  const elx = n.nodeType === 1 ? n : n.parentElement;
  const f = elx && elx.closest('[data-field="html"],[data-field="body"],[data-field="caption"],[data-field="cell"]');
  if (!f || !$('#page').contains(f) || f.getAttribute('contenteditable') !== 'true' || !s.toString().trim()) { hideToolbar(); return; }
  tbState.field = f; tbState.range = r.cloneRange();
  toolbar.hidden = false;
  $$('.stb-turn', toolbar).forEach(x => x.hidden = f.dataset.field !== 'html');
  ['bold', 'italic', 'underline', 'strikeThrough'].forEach(c => { const b = $('.stb-' + c, toolbar); try { b.classList.toggle('on', document.queryCommandState(c)); } catch (e) { } });
  const rect = r.getBoundingClientRect(), tw = toolbar.offsetWidth, th = toolbar.offsetHeight;
  let top = rect.top - th - 8; if (top < 8) top = rect.bottom + 8;
  toolbar.style.top = top + 'px';
  toolbar.style.left = Math.max(8, Math.min(innerWidth - tw - 8, rect.left + rect.width / 2 - tw / 2)) + 'px';
}
function restoreRange() {
  const r = tbState.range, f = tbState.field;
  if (!r || !f || !f.isConnected) return false;
  f.focus({ preventScroll: true });
  const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true;
}
const fire = f => f.dispatchEvent(new Event('input', { bubbles: true }));
function toggleInlineCode() {
  if (!restoreRange()) return;
  const f = tbState.field, s = getSelection(), r = s.getRangeAt(0);
  const n = r.commonAncestorContainer, anc = (n.nodeType === 1 ? n : n.parentElement).closest('code');
  if (anc && f.contains(anc)) anc.replaceWith(document.createTextNode(anc.textContent));
  else {
    const txt = r.toString(); r.deleteContents();
    const c = document.createElement('code'); c.textContent = txt; r.insertNode(c);
    r.selectNodeContents(c); s.removeAllRanges(); s.addRange(r);
  }
  fire(f); setTimeout(updateToolbar);
}
function wrapColor(cls) {
  if (!restoreRange()) return;
  const f = tbState.field, s = getSelection(), r = s.getRangeAt(0);
  const frag = r.extractContents();
  [...frag.querySelectorAll('span')].forEach(sp => { if ([...sp.classList].some(c => /^(c|bg)-/.test(c))) sp.replaceWith(...sp.childNodes); });
  if (cls) {
    const span = document.createElement('span'); span.className = cls; span.append(frag);
    r.insertNode(span); r.selectNodeContents(span);
  } else {
    const first = frag.firstChild, last = frag.lastChild; r.insertNode(frag);
    if (first) { r.setStartBefore(first); r.setEndAfter(last); }
  }
  s.removeAllRanges(); s.addRange(r); fire(f);
}
function colorInlineMenu(rect) {
  menu(rect, [
    { section: 'Warna teks' },
    ...COLORS.map(([k, l]) => ({ icHtml: `<span class="swatch c-${k}">A</span>`, label: l, action: () => wrapColor(k === 'default' ? '' : 'c-' + k) })),
    { section: 'Warna latar' },
    ...COLORS.filter(([k]) => k !== 'default').map(([k, l]) => ({ icHtml: `<span class="swatch bg-${k}">A</span>`, label: 'Latar ' + l.toLowerCase(), action: () => wrapColor('bg-' + k) })),
  ]);
}
function linkPopover(rect) {
  const saved = tbState.range && tbState.range.cloneRange(), f = tbState.field;
  if (!saved) return;
  const n = saved.commonAncestorContainer, a = (n.nodeType === 1 ? n : n.parentElement).closest('a');
  const box = h('div', { class: 'link-pop' });
  const inp = h('input', { class: 'input', placeholder: 'Tempel tautan…' }); if (a) inp.value = a.getAttribute('href');
  let ref;
  const apply = () => {
    let url = inp.value.trim(); ref.close();
    tbState.range = saved; tbState.field = f;
    if (!restoreRange()) return;
    if (!url) document.execCommand('unlink');
    else { if (!/^[a-z]+:/i.test(url) && !url.startsWith('#')) url = 'https://' + url; document.execCommand('createLink', false, url); }
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
  box.append(inp, h('div', { class: 'link-acts' }, h('button', { class: 'btn-primary', onclick: apply }, 'Terapkan'), a ? h('button', { class: 'chip', onclick: () => { inp.value = ''; apply(); } }, 'Hapus tautan') : null));
  ref = popover(rect, box);
  setTimeout(() => inp.focus());
}

/* ---------------- Event editor ---------------- */
function cleanEmpty(f) { if (!f.textContent && !f.querySelector('img') && f.innerHTML !== '') f.innerHTML = ''; }
function findCard(b, colId, cardId) { const col = b.columns.find(c => c.id === colId); return col && col.cards.find(c => c.id === cardId); }

function onInput(e) {
  const f = e.target.closest && e.target.closest('[data-field]'); if (!f) return;
  const p = cur(); if (!p) return;
  const field = f.dataset.field;
  if (field === 'title') {
    if (!f.textContent) f.innerHTML = '';
    p.title = f.textContent.replace(/\n/g, ' ');
    touch(); refreshTitles(p); return;
  }
  const bEl = f.closest('.block'); const b = bEl && getBlock(bEl.dataset.id); if (!b) return;
  switch (field) {
    case 'html': cleanEmpty(f); b.html = f.innerHTML; if (!handleMarkdown(f, b, e)) handleSlashInput(f, b, e); break;
    case 'code': b.html = f.textContent; break;
    case 'body': cleanEmpty(f); b.body = f.innerHTML; break;
    case 'caption': cleanEmpty(f); b.caption = f.innerHTML; break;
    case 'cell': b.rows[+f.dataset.r][+f.dataset.c] = f.innerHTML; break;
    case 'colname': { const col = b.columns.find(c => c.id === f.dataset.col); if (col) col.name = f.textContent; break; }
    case 'card': { const cd = findCard(b, f.dataset.col, f.dataset.card); if (cd) cd.text = f.textContent; break; }
  }
  touch();
  if ($('#tpl') || isEmptyPage(p)) maybeTemplates();
}

function onEnter(f, b) {
  const p = cur(), txt = f.textContent;
  if (!txt && LIST_TYPES.has(b.type)) {
    if (b.indent) b.indent--; else convertType(b, 'text');
    touch(); renderBlocks(); focusBlock(b.id, 0); return;
  }
  if (caretCollapsed() && caretOffset(f) === 0 && txt.length) {
    const nb = newBlock(CONT_TYPES.has(b.type) ? b.type : 'text'); if (b.indent) nb.indent = b.indent;
    p.blocks.splice(idxOf(b.id), 0, nb); touch(); renderBlocks(); focusBlock(b.id, 0); return;
  }
  const [before, after] = splitAtCaret(f);
  b.html = before;
  const nb = newBlock(CONT_TYPES.has(b.type) ? b.type : 'text', after);
  if (b.indent) nb.indent = b.indent;
  insertAfterId(b.id, nb); touch(); renderBlocks(); focusBlock(nb.id, 0);
}
function onBackspace(f, b) {
  const p = cur();
  if (b.type !== 'text') {
    if (b.indent && CONT_TYPES.has(b.type)) b.indent--; else convertType(b, 'text');
    touch(); renderBlocks(); focusBlock(b.id, 0); return;
  }
  if (b.indent) { b.indent--; touch(); renderBlocks(); focusBlock(b.id, 0); return; }
  const i = idxOf(b.id), prev = p.blocks[i - 1];
  if (!prev) {
    if (!f.textContent && p.blocks.length > 1) { p.blocks.splice(i, 1); touch(); renderBlocks(); }
    focusTitle('end'); return;
  }
  if (TEXT_TYPES.has(prev.type)) {
    const pos = textOf(prev).length;
    if (prev.type === 'code') prev.html += f.textContent; else prev.html = tidy(prev.html) + (b.html || '');
    p.blocks.splice(i, 1); touch(); renderBlocks(); focusBlock(prev.id, pos); return;
  }
  if (!f.textContent) {
    p.blocks.splice(i, 1); ensureBlock(p); touch(); renderBlocks();
    const blocks = cur().blocks; let j = Math.min(i - 1, blocks.length - 1);
    while (j >= 0 && !TEXT_TYPES.has(blocks[j].type)) j--;
    if (j >= 0) focusBlock(blocks[j].id, 'end');
  }
}
function onDelete(f, b) {
  const p = cur(), i = idxOf(b.id), next = p.blocks[i + 1];
  if (!next || !TEXT_TYPES.has(next.type) || next.type === 'code' || b.type === 'code') return false;
  const pos = f.textContent.length;
  b.html = tidy(b.html) + (next.html || ''); p.blocks.splice(i + 1, 1);
  touch(); renderBlocks(); focusBlock(b.id, pos); return true;
}
function onTitleKey(e, f) {
  const p = cur();
  if (e.key === 'Enter') {
    e.preventDefault();
    const first = p.blocks[0];
    if (first && first.type === 'text' && !tidy(first.html)) focusBlock(first.id, 0);
    else { const nb = newBlock(); p.blocks.unshift(nb); touch(); renderBlocks(); focusBlock(nb.id, 0); }
  } else if (e.key === 'ArrowDown' && onLastLine(f)) {
    const el = $('#editor [data-field="html"], #editor [data-field="code"]');
    if (el) { e.preventDefault(); setCaret(el, 0); }
  }
}
function onCellKey(e, f) {
  const b = getBlock(f.closest('.block').dataset.id), r = +f.dataset.r, c = +f.dataset.c, cols = b.rows[0].length;
  const goCell = (rr, cc) => setCaret($(`.block[data-id="${b.id}"] .cell[data-r="${rr}"][data-c="${cc}"]`), 'end');
  const addRow = () => { b.rows.push(Array(cols).fill('')); touch(); renderBlocks(); };
  if (e.key === 'Tab') {
    e.preventDefault();
    let rr = r, cc = c + (e.shiftKey ? -1 : 1);
    if (cc >= cols) { cc = 0; rr++; } if (cc < 0) { cc = cols - 1; rr--; }
    if (rr < 0) return;
    if (rr >= b.rows.length) addRow();
    goCell(rr, cc);
  } else if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (r + 1 >= b.rows.length) addRow();
    goCell(r + 1, c);
  }
}

function onKeyDown(e) {
  const f = e.target.closest && e.target.closest('[data-field]'); if (!f) return;
  const field = f.dataset.field;
  if (linkMenu.el) {
    const n = LINK_CHOICES.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); linkMenu.sel = (linkMenu.sel + 1) % n; paintLinkMenu(); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); linkMenu.sel = (linkMenu.sel - 1 + n) % n; paintLinkMenu(); return; }
    if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); applyLinkChoice(LINK_CHOICES[linkMenu.sel][0]); return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeLinkMenu(true); return; }
    if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) closeLinkMenu(true);
  }
  if (slash.open && field === 'html') {
    const n = Math.max(1, slash.items.length);
    if (e.key === 'ArrowDown') { e.preventDefault(); slash.sel = (slash.sel + 1) % n; highlightSlash(); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); slash.sel = (slash.sel - 1 + n) % n; highlightSlash(); return; }
    if ((e.key === 'Enter' || e.key === 'Tab') && slash.items.length) { e.preventDefault(); applySlash(slash.sel); return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSlash(); return; }
  }
  if (field === 'title') return onTitleKey(e, f);
  // Ctrl+A pertama: pilih teks di blok ini. Ctrl+A kedua (teks sudah terpilih semua): pilih semua blok.
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'a' && field !== 'colname' && field !== 'card') {
    const s = getSelection(), len = f.textContent.length;
    if (!len || s.toString().length >= len) { e.preventDefault(); selectAllBlocks(); }
    return;
  }
  if (field === 'colname' || field === 'card' || field === 'caption') {
    if ((e.key === 'Enter' && !e.shiftKey) || e.key === 'Escape') { e.preventDefault(); f.blur(); }
    return;
  }
  if (field === 'cell') return onCellKey(e, f);
  if (field === 'body') return;
  const bEl = f.closest('.block'), b = bEl && getBlock(bEl.dataset.id); if (!b) return;
  const mod = e.ctrlKey || e.metaKey, k = e.key;
  if (mod && e.shiftKey && (k === 'ArrowUp' || k === 'ArrowDown')) { e.preventDefault(); moveBlock(b.id, k === 'ArrowUp' ? -1 : 1); return; }
  if (mod && !e.shiftKey && !e.altKey && k.toLowerCase() === 'd') { e.preventDefault(); duplicateBlock(b.id); return; }
  if (mod && e.altKey && /^Digit\d$/.test(e.code)) {
    const t = TURN_KEYS[e.code.slice(5)];
    if (t && TEXT_TYPES.has(b.type)) { e.preventDefault(); convertType(b, t); touch(); renderBlocks(); focusBlock(b.id, 'end'); }
    return;
  }
  const collapsed = caretCollapsed();
  if (field === 'code') {
    if (k === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '  '); return; }
    if (k === 'Enter' && !PT) { e.preventDefault(); document.execCommand('insertText', false, '\n'); return; }
    if (k === 'Backspace' && collapsed && !f.textContent) { e.preventDefault(); convertType(b, 'text'); touch(); renderBlocks(); focusBlock(b.id, 0); return; }
  } else {
    if (k === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); onEnter(f, b); return; }
    if (k === 'Enter' && e.shiftKey) { e.preventDefault(); document.execCommand('insertLineBreak'); return; }
    if (k === 'Backspace' && collapsed && caretOffset(f) === 0) { e.preventDefault(); onBackspace(f, b); return; }
    if (k === 'Delete' && collapsed && caretOffset(f) === f.textContent.length) { if (onDelete(f, b)) e.preventDefault(); return; }
    if (k === 'Tab') {
      e.preventDefault();
      const off = caretOffset(f);
      b.indent = Math.max(0, Math.min(6, (b.indent || 0) + (e.shiftKey ? -1 : 1))); if (!b.indent) delete b.indent;
      touch(); renderBlocks(); focusBlock(b.id, off); return;
    }
  }
  if (k === 'ArrowUp' && collapsed && !e.shiftKey && onFirstLine(f)) {
    e.preventDefault(); const pr = neighborEditable(b.id, -1);
    if (pr) setCaret(pr, 'end'); else focusTitle('end'); return;
  }
  if (k === 'ArrowDown' && collapsed && !e.shiftKey && onLastLine(f)) {
    const nx = neighborEditable(b.id, 1); if (nx) { e.preventDefault(); setCaret(nx, 0); } return;
  }
  if (k === 'Escape') f.blur();
}

function inlineMdToHtml(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
    .replace(/~~([^~]+)~~/g, '<s>$1</s>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
}
function parseMdLine(ln) {
  let m; const ind = Math.min(6, Math.floor((ln.match(/^\s*/)[0].replace(/\t/g, '  ').length) / 2));
  const withInd = b => { if (ind) b.indent = ind; return b; };
  if ((m = ln.match(/^(#{1,3})\s+(.*)/))) return B('h' + m[1].length, inlineMdToHtml(m[2]));
  if ((m = ln.match(/^\s*[-*+]\s+\[( |x|X)\]\s*(.*)/))) return withInd(B('todo', inlineMdToHtml(m[2]), { checked: m[1] !== ' ' }));
  if ((m = ln.match(/^\s*[-*+•]\s+(.*)/))) return withInd(B('bullet', inlineMdToHtml(m[1])));
  if ((m = ln.match(/^\s*\d+[.)]\s+(.*)/))) return withInd(B('number', inlineMdToHtml(m[1])));
  if ((m = ln.match(/^>\s?(.*)/))) return B('quote', inlineMdToHtml(m[1]));
  if (/^\s*(-{3,}|\*{3,})\s*$/.test(ln)) return B('divider');
  return B('text', inlineMdToHtml(ln));
}
function onPaste(e) {
  const f = e.target.closest && e.target.closest('[data-field]'); if (!f) return;
  const cd = e.clipboardData, field = f.dataset.field;
  const file = [...cd.files].find(x => x.type.startsWith('image/'));
  if (file && field === 'html') {
    e.preventDefault();
    const b = getBlock(f.closest('.block').dataset.id);
    fileToDataURL(file).then(url => {
      const nb = B('image', '', { url }), p = cur();
      if (!tidy(b.html)) replaceBlock(b, nb); else insertAfterId(b.id, nb);
      const i = idxOf(nb.id); if (!p.blocks[i + 1]) p.blocks.push(newBlock());
      touch(); renderBlocks();
    });
    return;
  }
  const plainOnly = Date.now() - plainPasteAt < 1500; plainPasteAt = 0; // Ctrl+Shift+V = tanpa format
  const text = cd.getData('text/plain'), html = plainOnly ? '' : cd.getData('text/html');
  const rich = field === 'html' || field === 'body' || field === 'cell' || field === 'caption';
  if (!text && !html) return;
  e.preventDefault();
  // Kolom teks polos: judul, kode, nama grup, kartu.
  if (!rich) {
    document.execCommand('insertText', false, field === 'code' ? text : text.replace(/\s*\n\s*/g, ' '));
    return;
  }
  // Tempel sebuah tautan (http/https).
  const urlTxt = (text || '').trim();
  if (/^https?:\/\/[^\s<>"']+$/i.test(urlTxt) && !cd.getData(CLIP_TYPE)) {
    const s = getSelection();
    // Ada teks yang disorot: jadikan teks itu tautan.
    if (s.rangeCount && !s.isCollapsed && f.contains(s.anchorNode) && f.contains(s.focusNode) && s.toString().trim()) {
      document.execCommand('createLink', false, urlTxt); return;
    }
    const mid = uid();
    insertHtmlAtCaret(f, `<a href="${esc(urlTxt)}" data-mid="${mid}">${esc(urlTxt)}</a>`);
    if (field === 'html' && !plainOnly) openLinkMenu(f, f.closest('.block').dataset.id, urlTxt, mid);
    else { const a = f.querySelector(`a[data-mid="${mid}"]`); if (a) { a.removeAttribute('data-mid'); fire(f); } }
    return;
  }
  // Tentukan blok yang akan ditempel (dengan format bila ada).
  let blocks = null;
  const own = plainOnly ? '' : (cd.getData(CLIP_TYPE) || ownBlocksFromHtml(html));
  if (own) { try { blocks = freshBlocks(JSON.parse(own)); } catch (err) { blocks = null; } }
  if (!blocks && html && !looksLikeCode(html)) blocks = htmlToBlocks(html);
  if (!blocks || !blocks.length) {
    if (!text) return;
    if (!text.includes('\n')) { document.execCommand('insertText', false, text); return; }
    if (looksLikeCode(html) && field === 'html') blocks = [B('code', text.replace(/\r/g, '').replace(/\n$/, ''))];
    else blocks = text.replace(/\r/g, '').split('\n').filter(l => l.trim()).map(parseMdLine);
  }
  // Di dalam toggle, sel tabel, atau keterangan gambar: tempel sebagai teks berformat saja.
  if (field !== 'html') {
    const inline = blocks.filter(b => TEXT_TYPES.has(b.type) && b.type !== 'code').map(b => b.html).filter(Boolean).join('<br>');
    if (inline) insertHtmlAtCaret(f, inline); else document.execCommand('insertText', false, text);
    return;
  }
  pasteBlocksAt(f, getBlock(f.closest('.block').dataset.id), blocks);
}

/* ---------- Salin & tempel dengan format ---------- */
const CLIP_TYPE = 'application/x-catatan-blocks';
let plainPasteAt = 0;
// Ctrl+Z = undo, Ctrl+Y / Ctrl+Shift+Z = redo (memakai riwayat Catatan, bukan bawaan browser).
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
  const k = e.key.toLowerCase(); if (k !== 'z' && k !== 'y') return;
  const t = e.target;
  if (t && t.closest && t.closest('input, textarea')) return; // kolom input biasa: pakai undo bawaan
  if (!$('#editor') || popStack.length || (t && t.closest && t.closest('.peek-back, .modal-back'))) return;
  e.preventDefault(); e.stopPropagation();
  undoRedo(k === 'y' || e.shiftKey);
}, true);
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'v') plainPasteAt = Date.now(); }, true);
const COLOR_RE = /^(c|bg)-(gray|brown|orange|yellow|green|blue|purple|pink|red|default)$/;
const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'HR', 'TABLE', 'IMG', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER', 'MAIN', 'ASIDE', 'NAV', 'FIGURE', 'FIGCAPTION', 'DL', 'DT', 'DD', 'ADDRESS']);
const BLOCK_SEL = [...BLOCK_TAGS].join(',').toLowerCase();

function insertHtmlAtCaret(f, html) {
  const s = getSelection(); if (!s.rangeCount) return;
  const r = s.getRangeAt(0); if (!f.contains(r.startContainer) || !f.contains(r.endContainer)) return;
  r.deleteContents();
  const frag = r.createContextualFragment(html), last = frag.lastChild;
  r.insertNode(frag);
  if (last) { r.setStartAfter(last); r.collapse(true); s.removeAllRanges(); s.addRange(r); }
  fire(f);
}
/* Tempel daftar blok di posisi kursor dalam blok teks b. */
function pasteBlocksAt(f, b, blocks) {
  const p = cur();
  // Pastikan kursor memang berada di dalam baris ini; kalau tidak, taruh di akhir baris.
  const s0 = getSelection();
  if (!s0.rangeCount || !f.contains(s0.getRangeAt(0).startContainer) || !f.contains(s0.getRangeAt(0).endContainer)) setCaret(f, 'end');
  const [before, after] = splitAtCaret(f);
  const wasEmpty = !before && !after && b.type === 'text';
  const list = blocks.slice();
  b.html = before;
  // Blok teks pertama digabung ke baris yang sedang diketik (seperti di Notion).
  if (list[0] && list[0].type === 'text' && !wasEmpty) { b.html = before + list[0].html; list.shift(); }
  let idx = idxOf(b.id);
  if (wasEmpty && list.length) { p.blocks.splice(idx, 1); idx--; }
  list.forEach((nb, k) => { if (b.indent && !nb.indent && CONT_TYPES.has(nb.type)) nb.indent = b.indent; p.blocks.splice(idx + 1 + k, 0, nb); });
  let target = list.length ? list[list.length - 1] : b;
  let pos;
  if (TEXT_TYPES.has(target.type) && target.type !== 'code') {
    pos = textOf(target).length; target.html = (target.html || '') + (after || '');
  } else {
    const nb = B('text', after || ''); p.blocks.splice(idxOf(target.id) + 1, 0, nb); target = nb; pos = 0;
  }
  ensureBlock(p); touch(); renderBlocks();
  if (p.blocks.includes(target)) focusBlock(target.id, pos);
}
function freshBlocks(list) {
  if (!Array.isArray(list)) return null;
  return list.filter(b => b && typeof b.type === 'string').map(b => {
    const c = JSON.parse(JSON.stringify(b)); c.id = uid();
    if (c.columns) c.columns.forEach(col => { col.id = uid(); (col.cards || []).forEach(cd => cd.id = uid()); });
    if (c.items) c.items.forEach(it => it.id = uid());
    if (TEXT_TYPES.has(c.type) && c.type !== 'code') c.html = htmlToBlocksInline(c.html);
    if (c.body) c.body = htmlToBlocksInline(c.body);
    if (c.rows) c.rows = c.rows.map(r => r.map(x => htmlToBlocksInline(x)));
    return c;
  });
}
/* Bersihkan HTML inline (dipakai juga untuk data dari Catatan sendiri). */
function htmlToBlocksInline(html) {
  const d = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html').body.firstChild;
  return trimHtml(inlineHtml(d, true));
}
function ownBlocksFromHtml(html) {
  if (!html || !html.includes('data-catatan-blocks')) return null;
  const el = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-catatan-blocks]');
  if (!el) return null;
  try { return decodeURIComponent(escape(atob(el.getAttribute('data-catatan-blocks')))); } catch (e) { return null; }
}
function looksLikeCode(html) {
  if (!html) return false;
  return /white-space:\s*pre/i.test(html) && /font-family:[^;"]*(consolas|courier|monaco|menlo|monospace|mono)/i.test(html) && !/data-catatan-blocks/.test(html);
}
const trimHtml = h => h.replace(/^(\s|&nbsp;|<br>)+/, '').replace(/(\s|&nbsp;|<br>)+$/, '');

/* Ubah warna CSS sembarang ke warna palet Catatan (agar cocok di mode terang & gelap). */
let colorCtx;
function nearColor(str, kind) {
  if (!str || /^(inherit|initial|transparent|currentcolor|unset)$/i.test(str.trim())) return null;
  colorCtx ||= document.createElement('canvas').getContext('2d');
  colorCtx.fillStyle = '#010203'; colorCtx.fillStyle = str;
  const v = colorCtx.fillStyle;
  if (v === '#010203') return null;
  let r, g, b, a = 1, m;
  if ((m = v.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i))) { r = parseInt(m[1], 16); g = parseInt(m[2], 16); b = parseInt(m[3], 16); }
  else if ((m = v.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/))) { r = +m[1]; g = +m[2]; b = +m[3]; a = m[4] == null ? 1 : +m[4]; }
  else return null;
  if (a < .15) return null;
  const R = r / 255, G = g / 255, Bv = b / 255, max = Math.max(R, G, Bv), min = Math.min(R, G, Bv), l = (max + min) / 2, dlt = max - min;
  const s = dlt === 0 ? 0 : dlt / (1 - Math.abs(2 * l - 1));
  if (kind === 'bg' && l > .96) return null;
  if (s < .18 || dlt < .08) return kind === 'c' ? (l > .35 && l < .75 ? 'c-gray' : null) : (l < .93 ? 'bg-gray' : null);
  let hue = 0;
  if (max === R) hue = 60 * (((G - Bv) / dlt) % 6); else if (max === G) hue = 60 * ((Bv - R) / dlt + 2); else hue = 60 * ((R - G) / dlt + 4);
  if (hue < 0) hue += 360;
  let name = hue < 14 || hue >= 345 ? 'red' : hue < 40 ? 'orange' : hue < 66 ? 'yellow' : hue < 170 ? 'green' : hue < 250 ? 'blue' : hue < 290 ? 'purple' : 'pink';
  if (name === 'orange' && l < .42 && s < .6) name = 'brown';
  return `${kind}-${name}`;
}

/* Ambil isi inline dari elemen: hanya format yang diizinkan (aman dari skrip). */
function inlineHtml(n, top) {
  if (n.nodeType === 3) return esc(n.nodeValue.replace(/[\r\n\t ]+/g, ' '));
  if (n.nodeType !== 1) return '';
  const t = n.tagName;
  if (['SCRIPT', 'STYLE', 'META', 'TITLE', 'HEAD', 'LINK', 'NOSCRIPT', 'TEMPLATE', 'IFRAME', 'OBJECT', 'SVG', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(t)) return '';
  if (t === 'BR') return '<br>';
  // Label "Sebut" (ikon situs + judul): dibangun ulang dengan aman.
  if (t === 'A' && n.classList.contains('mention')) {
    const href = (n.getAttribute('href') || '').trim();
    if (!/^https?:/i.test(href)) return esc(n.textContent);
    const img = n.querySelector('img'), src = img && /^https?:\/\//i.test(img.getAttribute('src') || '') ? img.getAttribute('src') : '';
    return mentionHtml(href, n.textContent.trim() || hostOf(href), src);
  }
  const kids = [...n.childNodes];
  let inner = '';
  kids.forEach((k, i) => {
    let part = inlineHtml(k);
    if (k.nodeType === 1 && BLOCK_TAGS.has(k.tagName) && part && i < kids.length - 1) part += '<br>';
    inner += part;
  });
  if (top || !inner) return inner;
  const st = n.style || {};
  const fw = st.fontWeight;
  const normalW = fw === 'normal' || fw === '400' || fw === 'lighter';
  const wraps = [];
  if (((t === 'B' || t === 'STRONG') && !normalW) || fw === 'bold' || fw === 'bolder' || parseInt(fw) >= 600) wraps.push('b');
  if (((t === 'I' || t === 'EM') && st.fontStyle !== 'normal') || st.fontStyle === 'italic') wraps.push('i');
  const td = `${st.textDecoration || ''} ${st.textDecorationLine || ''}`;
  if ((t === 'U' || t === 'INS' || /underline/.test(td)) && t !== 'A') wraps.push('u');
  if (t === 'S' || t === 'STRIKE' || t === 'DEL' || /line-through/.test(td)) wraps.push('s');
  if (t === 'CODE' || t === 'KBD' || t === 'SAMP') wraps.push('code');
  let html = inner;
  for (const w of wraps) html = `<${w}>${html}</${w}>`;
  let cls = [...(n.classList || [])].filter(c => COLOR_RE.test(c));
  if (!cls.length && t !== 'A' && t !== 'CODE') {
    const c = nearColor(st.color || (t === 'FONT' ? n.getAttribute('color') : ''), 'c'); if (c) cls.push(c);
    const bgc = nearColor(st.backgroundColor || (t === 'MARK' ? '#fbf3db' : ''), 'bg'); if (bgc) cls.push(bgc);
  }
  if (cls.length) html = `<span class="${cls.join(' ')}">${html}</span>`;
  if (t === 'A') {
    const href = n.getAttribute('href') || '';
    if (/^(https?:|mailto:|tel:)/i.test(href.trim())) html = `<a href="${esc(href.trim())}">${html}</a>`;
  }
  return html;
}

/* Ubah HTML (dari web, Word, Google Docs, atau Catatan) menjadi blok-blok Catatan. */
function htmlToBlocks(html) {
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  const out = [];
  const push = (type, el, depth, extra) => {
    const hh = trimHtml(inlineHtml(el, true));
    if (!tmp(hh).textContent.trim()) return;
    const b = B(type, hh, extra); if (depth && CONT_TYPES.has(type)) b.indent = Math.min(6, depth);
    out.push(b);
  };
  const handleLi = (li, type, depth) => {
    const cb = li.querySelector(':scope > input[type=checkbox], :scope > p > input[type=checkbox], :scope > label > input[type=checkbox]');
    const clone = li.cloneNode(true);
    clone.querySelectorAll(':scope > ul, :scope > ol').forEach(x => x.remove());
    push(cb ? 'todo' : type, clone, depth, cb ? { checked: cb.checked || cb.hasAttribute('checked') } : undefined);
    li.querySelectorAll(':scope > ul, :scope > ol').forEach(sub => handleBlock(sub, depth + 1));
  };
  const handleBlock = (n, depth) => {
    const t = n.tagName;
    if (/^H[1-6]$/.test(t)) { push('h' + Math.min(3, +t[1]), n, 0); return; }
    if (t === 'UL' || t === 'OL') {
      for (const li of n.children) { if (li.tagName === 'LI') handleLi(li, t === 'OL' ? 'number' : 'bullet', depth); else walk(li, depth); }
      return;
    }
    if (t === 'LI') { handleLi(n, 'bullet', depth); return; }
    if (t === 'BLOCKQUOTE') { push('quote', n, 0); return; }
    if (t === 'PRE') { const code = n.textContent.replace(/\n$/, ''); if (code.trim()) out.push(B('code', code)); return; }
    if (t === 'HR') { out.push(B('divider')); return; }
    if (t === 'IMG') { const src = (n.getAttribute('src') || '').trim(); if (/^(https?:|data:image\/)/i.test(src)) out.push(B('image', '', { url: src })); return; }
    if (t === 'TABLE') {
      const rows = [...n.rows].map(r => [...r.cells].map(c => trimHtml(inlineHtml(c, true))));
      if (rows.length) { const cols = Math.max(...rows.map(r => r.length)); rows.forEach(r => { while (r.length < cols) r.push(''); }); out.push(B('table', '', { rows, header: !!n.querySelector('th') })); }
      return;
    }
    if (n.querySelector(BLOCK_SEL)) walk(n, depth); else push('text', n, depth);
  };
  const walk = (node, depth) => {
    let buf = [];
    const flush = () => {
      if (!buf.length) return;
      const d = document.createElement('div'); buf.forEach(x => d.append(x.cloneNode(true))); buf = [];
      push('text', d, depth);
    };
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 1 && BLOCK_TAGS.has(n.tagName)) { flush(); handleBlock(n, depth); }
      else if (n.nodeType === 1 && n.querySelector(BLOCK_SEL)) { flush(); walk(n, depth); } // mis. pembungkus <b> dari Google Docs
      else if (n.nodeType === 1 || n.nodeType === 3) buf.push(n);
    }
    flush();
  };
  walk(body, 0);
  return out;
}

/* Blok -> HTML untuk papan klip (agar format tetap ada saat ditempel di Word/WhatsApp Web, dll.) */
function blocksToHtml(blocks) {
  const parts = blocks.map(b => {
    const x = b.html || '';
    switch (b.type) {
      case 'h1': case 'h2': case 'h3': return `<${b.type}>${x}</${b.type}>`;
      case 'bullet': return `<ul><li>${x}</li></ul>`;
      case 'number': return `<ol><li>${x}</li></ol>`;
      case 'todo': return `<ul><li><input type="checkbox"${b.checked ? ' checked' : ''}> ${x}</li></ul>`;
      case 'quote': return `<blockquote>${x}</blockquote>`;
      case 'callout': return `<blockquote>${esc(b.icon || '💡')} ${x}</blockquote>`;
      case 'toggle': return `<p>▸ ${x}</p>${b.body ? `<blockquote>${b.body}</blockquote>` : ''}`;
      case 'code': return `<pre>${esc(x)}</pre>`;
      case 'divider': return '<hr>';
      case 'image': return b.url ? `<p><img src="${esc(b.url)}" alt=""></p>` : '';
      case 'table': return `<table>${b.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
      case 'page': { const lp = db.pages[b.pageId]; return lp ? `<p>📄 ${esc(pTitle(lp))}</p>` : ''; }
      case 'bookmark': case 'embed': return b.url ? `<p><a href="${esc(b.url)}">${esc((b.meta && b.meta.title) || b.url)}</a></p>` : '';
      default: return `<p>${x}</p>`;
    }
  });
  const enc = btoa(unescape(encodeURIComponent(JSON.stringify(blocks))));
  return `<div data-catatan-blocks="${enc}">${parts.join('')}</div>`;
}
function writeBlocksToClipboard(cd, blocks) {
  cd.setData('text/plain', pageToMd(cur(), blocks).trim());
  cd.setData('text/html', blocksToHtml(blocks));
  try { cd.setData(CLIP_TYPE, JSON.stringify(blocks)); } catch (e) { }
}
/* Event copy/cut global: blok terpilih, atau teks terpilih di dalam satu kolom. */
function onCopyCut(e) {
  const cut = e.type === 'cut';
  if (xsel.active) {
    const r = xselRange(); if (!r) return;
    e.preventDefault();
    writeBlocksToClipboard(e.clipboardData, blocksFromRange(r));
    if (cut) setTimeout(() => deleteCrossSelection(), 0);
    return;
  }
  if (hasBlockSel()) {
    e.preventDefault();
    writeBlocksToClipboard(e.clipboardData, selectedBlocks());
    return;
  }
  const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return;
  const r = s.getRangeAt(0), n = r.commonAncestorContainer;
  const f = (n.nodeType === 1 ? n : n.parentElement)?.closest('[data-field]');
  if (!f || !$('#page').contains(f) || !['html', 'body', 'cell', 'caption'].includes(f.dataset.field)) return;
  e.preventDefault();
  const d = document.createElement('div'); d.append(r.cloneContents());
  e.clipboardData.setData('text/plain', s.toString());
  e.clipboardData.setData('text/html', d.innerHTML);
  if (cut && f.getAttribute('contenteditable') === 'true') { r.deleteContents(); fire(f); }
}

function startCardEdit(tx) {
  const card = tx.closest('.card');
  tx.contentEditable = 'true'; if (card) card.draggable = false;
  setCaret(tx, 'end');
  tx.addEventListener('blur', () => { tx.contentEditable = 'false'; if (card) card.draggable = true; }, { once: true });
}

function onPageClick(e) {
  const p = cur(); if (!p) return;
  const t = e.target;
  const a = t.closest('a[href]');
  if (a && (e.ctrlKey || e.metaKey || a.classList.contains('mention') || !a.closest('[contenteditable="true"],[contenteditable="plaintext-only"]'))) { e.preventDefault(); window.open(a.href, '_blank', 'noopener'); return; }
  const bEl = t.closest('.block'); if (!bEl) return;
  const b = getBlock(bEl.dataset.id); if (!b) return;
  const rectOf = el => el.getBoundingClientRect();
  if (t.closest('.h-add')) { addBelowWithSlash(b); return; }
  if (t.closest('.h-drag')) { blockMenu(b, rectOf(t.closest('.h-drag'))); return; }
  const actEl = t.closest('[data-act]'), act = actEl && actEl.dataset.act;
  if (act === 'open-page') { if (alive(b.pageId)) go(b.pageId); return; }
  if (p.locked) return;
  if (t.closest('.check')) { b.checked = !b.checked; touch(); renderBlocks(); return; }
  if (t.closest('.tarrow')) {
    b.open = !b.open; touch(); renderBlocks();
    if (b.open) { const tb = $(`.block[data-id="${b.id}"] .tbody`); if (tb && !tb.textContent) setCaret(tb, 'end'); }
    return;
  }
  if (t.closest('.callout-icon')) { emojiPicker(rectOf(t.closest('.callout-icon')), em => { b.icon = em || '💡'; touch(); renderBlocks(); }, { allowRemove: false }); return; }
  if (t.closest('.code-lang')) { menu(rectOf(t.closest('.code-lang')), [{ section: 'Bahasa' }, ...LANGS.map(l => ({ label: l, check: (b.lang || 'Teks biasa') === l, action: () => { b.lang = l; touch(); renderBlocks(); } }))]); return; }
  if (t.closest('.code-copy')) { navigator.clipboard?.writeText(b.html || '').then(() => toast('Kode disalin'), () => toast('Gagal menyalin')); return; }
  const colId = actEl && actEl.dataset.col;
  switch (act) {
    case 'img-change': imagePicker(b, rectOf(actEl)); return;
    case 'link-set': linkBlockPicker(b, rectOf(actEl)); return;
    case 'img-del': b.url = ''; b.caption = ''; touch(); renderBlocks(); return;
    case 'tbl-row+': b.rows.push(Array(b.rows[0].length).fill('')); break;
    case 'tbl-col+': b.rows.forEach(r => r.push('')); break;
    case 'tbl-row-': if (b.rows.length > 1) b.rows.pop(); break;
    case 'tbl-col-': if (b.rows[0].length > 1) { b.rows.forEach(r => r.pop()); if (b.widths) b.widths.length = Math.min(b.widths.length, b.rows[0].length); } break;
    case 'tbl-head': b.header = !b.header; break;
    case 'card-add': {
      const col = b.columns.find(c => c.id === colId); const cd = { id: uid(), text: '' }; col.cards.push(cd);
      touch(); renderBlocks(); startCardEdit($(`.block[data-id="${b.id}"] .card-text[data-card="${cd.id}"]`)); return;
    }
    case 'card-del': { const col = b.columns.find(c => c.id === colId); col.cards = col.cards.filter(c => c.id !== actEl.dataset.card); break; }
    case 'col-add': b.columns.push({ id: uid(), name: 'Grup baru', color: COLORS[1 + Math.floor(Math.random() * 9)][0], cards: [] }); break;
    case 'col-menu': {
      const col = b.columns.find(c => c.id === colId);
      menu(rectOf(actEl), [
        { ic: 'edit', label: 'Ganti nama', action: () => setCaret($(`.block[data-id="${b.id}"] .pill[data-col="${col.id}"]`), 'end') },
        { ic: 'trash', label: 'Hapus grup', danger: true, action: () => { if (b.columns.length < 2) { toast('Papan butuh minimal satu grup'); return; } if (col.cards.length && !confirm(`Hapus grup "${col.name}" beserta ${col.cards.length} kartu?`)) return; b.columns = b.columns.filter(c => c !== col); touch(); renderBlocks(); } },
        { section: 'Warna' },
        ...COLORS.filter(([k]) => k !== 'default').map(([k, l]) => ({ icHtml: `<span class="swatch bg-${k}"></span>`, label: l, check: col.color === k, action: () => { col.color = k; touch(); renderBlocks(); } })),
      ]);
      return;
    }
    default: {
      const tx = t.closest('.card-text') || (t.closest('.card') && t.closest('.card').querySelector('.card-text'));
      if (tx && tx.contentEditable !== 'true') startCardEdit(tx);
      return;
    }
  }
  touch(); renderBlocks();
}

/* ---------------- Seret & lepas blok/kartu ---------------- */
let dragBlock = null, dropInfo = null, dragCard = null, cardDrop = null;
function endDrag() {
  $$('.block.dragging, .block.drop-before, .block.drop-after').forEach(b => b.classList.remove('dragging', 'drop-before', 'drop-after'));
  $$('.card.dragging').forEach(c => c.classList.remove('dragging'));
  $$('.card-ph').forEach(x => x.remove());
  dragBlock = dropInfo = dragCard = cardDrop = null;
}
function onDragStart(e) {
  const hd = e.target.closest && e.target.closest('.h-drag');
  if (hd) {
    const bEl = hd.closest('.block'); dragBlock = bEl.dataset.id;
    e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', '');
    try { e.dataTransfer.setDragImage(bEl, 20, 14); } catch (err) { }
    setTimeout(() => bEl.classList.add('dragging'));
    hideToolbar(); return;
  }
  const card = e.target.closest && e.target.closest('.card');
  if (card && card.draggable) {
    dragCard = { block: card.closest('.block').dataset.id, col: card.dataset.col, card: card.dataset.card };
    e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', '');
    setTimeout(() => card.classList.add('dragging'));
  }
}
function onDragOver(e) {
  if (dragBlock) {
    e.preventDefault();
    const blocks = $$('#editor > .block'); let target = null, after = false;
    for (const b of blocks) { const r = b.getBoundingClientRect(); target = b; if (e.clientY < r.top + r.height / 2) { after = false; break; } after = true; }
    blocks.forEach(b => b.classList.remove('drop-before', 'drop-after'));
    if (target) { target.classList.add(after ? 'drop-after' : 'drop-before'); dropInfo = { id: target.dataset.id, after }; }
    return;
  }
  if (dragCard) {
    const colEl = e.target.closest && e.target.closest('.bcol');
    if (!colEl || colEl.closest('.block').dataset.id !== dragCard.block) return;
    e.preventDefault();
    const list = colEl.querySelector('.bcards');
    const cards = $$('.card:not(.dragging)', list); let idx = cards.length;
    for (let i = 0; i < cards.length; i++) { const r = cards[i].getBoundingClientRect(); if (e.clientY < r.top + r.height / 2) { idx = i; break; } }
    $$('.card-ph').forEach(x => x.remove());
    const ph = h('div', { class: 'card-ph' });
    if (cards[idx]) list.insertBefore(ph, cards[idx]); else list.append(ph);
    cardDrop = { col: list.dataset.col, idx };
  }
}
function onDrop(e) {
  if (dragBlock && dropInfo) { e.preventDefault(); const d = dragBlock, di = dropInfo; endDrag(); moveBlockTo(d, di.id, di.after); return; }
  if (dragCard && cardDrop) {
    e.preventDefault();
    const dc = dragCard, cd = cardDrop; endDrag();
    const b = getBlock(dc.block); if (!b) return;
    const from = b.columns.find(c => c.id === dc.col), to = b.columns.find(c => c.id === cd.col);
    const ci = from.cards.findIndex(c => c.id === dc.card); if (ci < 0) return;
    const [card] = from.cards.splice(ci, 1);
    to.cards.splice(Math.min(cd.idx, to.cards.length), 0, card);
    touch(); renderBlocks();
  }
}

/* ---------------- Ekspor / impor ---------------- */
const safeName = s => s.replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 80) || 'halaman';
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }));
  const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function inlineToMd(html) {
  const walk = n => {
    if (n.nodeType === 3) return n.nodeValue.replace(/\u00a0/g, ' ');
    if (n.nodeType !== 1) return '';
    const inner = [...n.childNodes].map(walk).join('');
    switch (n.tagName) {
      case 'B': case 'STRONG': return inner.trim() ? `**${inner}**` : inner;
      case 'I': case 'EM': return inner.trim() ? `*${inner}*` : inner;
      case 'S': case 'STRIKE': case 'DEL': return `~~${inner}~~`;
      case 'CODE': return '`' + inner + '`';
      case 'A': return `[${inner}](${n.getAttribute('href')})`;
      case 'BR': return '\n';
      case 'DIV': case 'P': return '\n' + inner;
      default: return inner;
    }
  };
  return [...tmp(html).childNodes].map(walk).join('');
}
function pageToMd(p, onlyBlocks) {
  const out = onlyBlocks ? [] : [`# ${p.icon ? p.icon + ' ' : ''}${pTitle(p)}`, ''];
  const counts = [];
  for (const b of (onlyBlocks || p.blocks)) {
    const lvl = b.indent || 0, ind = '  '.repeat(lvl), t = inlineToMd(b.html);
    if (b.type === 'number') { counts[lvl] = (counts[lvl] || 0) + 1; counts.length = lvl + 1; } else counts.length = lvl;
    switch (b.type) {
      case 'text': out.push(ind + t, ''); break;
      case 'h1': out.push('# ' + t, ''); break;
      case 'h2': out.push('## ' + t, ''); break;
      case 'h3': out.push('### ' + t, ''); break;
      case 'bullet': out.push(ind + '- ' + t); break;
      case 'number': out.push(ind + counts[lvl] + '. ' + t); break;
      case 'todo': out.push(ind + `- [${b.checked ? 'x' : ' '}] ` + t); break;
      case 'toggle': out.push(ind + '- ' + t); if (b.body) out.push(inlineToMd(b.body).split('\n').map(l => ind + '  ' + l).join('\n')); break;
      case 'quote': out.push(t.split('\n').map(l => '> ' + l).join('\n'), ''); break;
      case 'callout': out.push(`> ${b.icon || '💡'} ${t.replace(/\n/g, '\n> ')}`, ''); break;
      case 'code': out.push('```' + (b.lang && b.lang !== 'Teks biasa' ? b.lang.toLowerCase() : ''), b.html || '', '```', ''); break;
      case 'divider': out.push('---', ''); break;
      case 'image': if (b.url) out.push(b.url.startsWith('data:') ? '*(gambar)*' : `![${htmlToText(b.caption)}](${b.url})`, ''); break;
      case 'page': { const lp = db.pages[b.pageId]; if (lp && alive(lp.id)) out.push(`📄 **${pTitle(lp)}**`, ''); break; }
      case 'table': b.rows.forEach((r, i) => { out.push('| ' + r.map(c => inlineToMd(c).replace(/\|/g, '\\|').replace(/\n/g, ' ')).join(' | ') + ' |'); if (i === 0) out.push('|' + r.map(() => ' --- ').join('|') + '|'); }); out.push(''); break;
      case 'board': b.columns.forEach(c => { out.push(`**${c.name}**`); c.cards.forEach(cd => out.push('- ' + cd.text)); out.push(''); }); break;
      case 'vault':
        out.push('| Nama | Username | Alamat | Kategori |', '| --- | --- | --- | --- |');
        b.items.forEach(it => out.push(`| ${[it.name, it.username, it.url, it.category].map(x => String(x || '').replace(/\|/g, '\\|')).join(' | ')} |`));
        out.push('', '*(Kata sandi tidak ikut diekspor.)*', ''); break;
      case 'bookmark': case 'embed': if (b.url) out.push(`[${(b.meta && b.meta.title) || b.url}](${b.url})`, ''); break;
    }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}
function exportBackup() {
  saveNow();
  const d = new Date().toISOString().slice(0, 10);
  download(`catatan-cadangan-${d}.json`, JSON.stringify(db, null, 1), 'application/json');
  toast('Cadangan diunduh');
}
function importBackup() {
  const inp = h('input', { type: 'file', accept: '.json,application/json' });
  inp.addEventListener('change', () => {
    const f = inp.files[0]; if (!f) return;
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const d = JSON.parse(fr.result);
        if (!d || typeof d.pages !== 'object' || !Array.isArray(d.root)) throw new Error('format');
        if (!confirm('Ganti semua data saat ini dengan isi cadangan?\nData yang sekarang akan ditimpa.')) return;
        db = migrate(d);
        if (!db.current || !alive(db.current)) db.current = childrenOf(null)[0] || null;
        saveNow(); renderAll(); toast('Cadangan berhasil diimpor');
      } catch (err) { toast('File cadangan tidak valid'); }
    };
    fr.readAsText(f);
  });
  inp.click();
}
function resetAll() {
  if (!confirm('Hapus SEMUA halaman dan mulai dari awal?\nTindakan ini tidak bisa dibatalkan. Ekspor cadangan dulu jika perlu.')) return;
  const now = Date.now(), tomb = { ...(db.tombstones || {}) };
  Object.keys(db.pages).forEach(id => { tomb[id] = now; });
  seed(); db.tombstones = tomb; db.pristine = false;
  saveNow(); location.hash = db.current; renderAll(); toast('Data direset');
}

/* ---------------- Toast ---------------- */
function toast(msg, actLabel, act) {
  const t = h('div', { class: 'toast' }, h('span', {}, msg));
  if (actLabel) t.append(h('button', { onclick: () => { act(); t.remove(); } }, actLabel));
  $('#toasts').append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 5000);
}

/* =========================================================
   Sinkronisasi Google Drive
   Data disimpan sebagai satu file JSON (catatan-notion-data.json) di Drive pengguna.
   Penggabungan per halaman: versi dengan cap waktu `mt` terbaru yang dipakai.
   ========================================================= */
const SYNC_KEY = 'catatan.sync';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const DRIVE_FILE = 'catatan-notion-data.json';
const sync = { st: {}, status: 'off', err: '', busy: false, again: false, t: null, client: null, clientFor: '', panelRefresh: null };
try { sync.st = JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { sync.st = {}; }
const saveSyncState = () => { try { localStorage.setItem(SYNC_KEY, JSON.stringify(sync.st)); } catch (e) { } };
const syncOn = () => !!(sync.st.enabled && sync.st.clientId);
const tokenValid = () => !!sync.st.token && sync.st.tokenExp > Date.now() + 60000;
const gisReady = () => !!(window.google && google.accounts && google.accounts.oauth2);
const isFileProto = () => location.protocol === 'file:';

const SYNC_LABEL = { off: 'Sinkronisasi', syncing: 'Menyinkronkan…', ok: 'Tersinkron', login: 'Masuk ulang ke Google', error: 'Gagal sinkron', offline: 'Offline' };
function setSyncStatus(s, err = '') { sync.status = s; sync.err = err; renderSyncBtn(); if (sync.panelRefresh) sync.panelRefresh(); }
function renderSyncBtn() {
  const b = $('#syncBtn'); if (!b) return;
  const s = syncOn() ? sync.status : 'off';
  b.innerHTML = icon('cloud') + `<span>${SYNC_LABEL[s] || 'Sinkronisasi'}</span>` + (syncOn() ? `<i class="sync-dot s-${s}"></i>` : '');
  b.title = (s === 'ok' && sync.st.lastSync ? 'Terakhir sinkron ' + ago(sync.st.lastSync) : (sync.err || 'Sinkronisasi Google Drive')) + ' · Ctrl+S = sinkronkan sekarang';
}

let gisLoading = null;
function loadGis() {
  if (gisReady()) return Promise.resolve();
  if (gisLoading) return gisLoading;
  gisLoading = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = () => res();
    s.onerror = () => { gisLoading = null; rej(new Error('Gagal memuat layanan login Google. Periksa koneksi internet.')); };
    document.head.append(s);
  });
  return gisLoading;
}

/* Harus dipanggil langsung dari klik pengguna, karena membuka jendela login Google. */
function connectDrive() {
  if (isFileProto()) { toast('Buka aplikasi lewat ikon iNOTE di Desktop untuk sinkronisasi.'); return; }
  if (!sync.st.clientId) { toast('Isi Client ID dulu.'); return; }
  if (!gisReady()) { loadGis().then(() => toast('Layanan Google siap. Klik "Hubungkan" sekali lagi.'), e => setSyncStatus('error', e.message)); return; }
  if (!sync.client || sync.clientFor !== sync.st.clientId) {
    sync.client = google.accounts.oauth2.initTokenClient({
      client_id: sync.st.clientId,
      scope: DRIVE_SCOPE,
      callback: onGoogleToken,
      error_callback: err => setSyncStatus(sync.st.enabled ? 'login' : 'off', err && err.type === 'popup_closed' ? 'Jendela login ditutup.' : 'Login Google gagal atau diblokir. Izinkan pop-up untuk situs ini.'),
    });
    sync.clientFor = sync.st.clientId;
  }
  sync.client.requestAccessToken({ prompt: sync.st.consented ? '' : 'consent' });
}
function onGoogleToken(r) {
  if (r.error) { setSyncStatus('error', 'Login gagal: ' + (r.error_description || r.error)); return; }
  if (!google.accounts.oauth2.hasGrantedAllScopes(r, DRIVE_SCOPE)) { setSyncStatus('error', 'Izin akses Google Drive tidak dicentang. Hubungkan lagi dan centang izinnya.'); return; }
  Object.assign(sync.st, { token: r.access_token, tokenExp: Date.now() + (Number(r.expires_in) || 3600) * 1000, enabled: true, consented: true });
  saveSyncState();
  toast('Terhubung ke Google Drive');
  runSync();
}
function disconnectDrive() {
  if (sync.st.token && gisReady()) { try { google.accounts.oauth2.revoke(sync.st.token, () => { }); } catch (e) { } }
  sync.st = { clientId: sync.st.clientId };
  saveSyncState(); clearTimeout(sync.t);
  setSyncStatus('off');
  toast('Sinkronisasi diputus. Catatan tetap ada di perangkat ini dan di Google Drive.');
}

async function gfetch(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers: { Authorization: 'Bearer ' + sync.st.token, ...(opts.headers || {}) } });
  if (r.status === 401) { sync.st.token = null; saveSyncState(); const e = new Error('Sesi Google berakhir'); e.auth = true; throw e; }
  return r;
}
async function apiErr(r) { let m = ''; try { m = (await r.json()).error.message; } catch (e) { } return new Error(`Google Drive error ${r.status}${m ? ': ' + m : ''}`); }
const DRIVE_API = 'https://www.googleapis.com/drive/v3/files';
const DRIVE_UP = 'https://www.googleapis.com/upload/drive/v3/files';
let drive = {
  async find() {
    const q = encodeURIComponent(`name='${DRIVE_FILE}' and trashed=false`);
    const r = await gfetch(`${DRIVE_API}?q=${q}&spaces=drive&orderBy=modifiedTime%20desc&fields=files(id,modifiedTime)`);
    if (!r.ok) throw await apiErr(r);
    return (await r.json()).files[0] || null;
  },
  async meta(id) {
    const r = await gfetch(`${DRIVE_API}/${id}?fields=id,modifiedTime,trashed`);
    if (r.status === 404) return null;
    if (!r.ok) throw await apiErr(r);
    const j = await r.json(); return j.trashed ? null : j;
  },
  async download(id) {
    const r = await gfetch(`${DRIVE_API}/${id}?alt=media`);
    if (!r.ok) throw await apiErr(r);
    return r.json();
  },
  async create(data) {
    const b = 'catatan' + uid();
    const meta = JSON.stringify({ name: DRIVE_FILE, mimeType: 'application/json', description: 'Data aplikasi iNOTE. Jangan diedit atau dihapus manual.' });
    const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${data}\r\n--${b}--`;
    const r = await gfetch(`${DRIVE_UP}?uploadType=multipart&fields=id,modifiedTime`, { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${b}` }, body });
    if (!r.ok) throw await apiErr(r);
    return r.json();
  },
  async update(id, data) {
    const r = await gfetch(`${DRIVE_UP}/${id}?uploadType=media&fields=id,modifiedTime`, { method: 'PATCH', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: data });
    if (r.status === 404) return null;
    if (!r.ok) throw await apiErr(r);
    return r.json();
  },
};

function sharedData() {
  return JSON.stringify({
    app: 'catatan', version: 1, savedAt: Date.now(),
    appVersion: APP_VERSION, newestVersion: newestVersion(),
    workspace: db.workspace, root: db.root, metaMt: db.metaMt || 0, tombstones: db.tombstones || {}, pages: db.pages,
  });
}
/* Versi iNOTE terbaru yang pernah terlihat di perangkat mana pun (lewat Google Drive). */
const newestVersion = () => cmpVersion(db.newestVersion, APP_VERSION) > 0 ? db.newestVersion : APP_VERSION;
let versionToastShown = false;
function noteRemoteVersion(R) {
  for (const v of [R.appVersion, R.newestVersion]) if (v && cmpVersion(v, newestVersion()) > 0) db.newestVersion = v;
  renderCredit();
  if (cmpVersion(newestVersion(), APP_VERSION) > 0 && !versionToastShown) {
    versionToastShown = true;
    toast(`Ada iNOTE versi lebih baru (v${newestVersion()}) di perangkat lain.`, 'Cara update', showUpdateHelp);
  }
}
function showUpdateHelp() {
  const r = $('#sbCredit').getBoundingClientRect();
  menu({ left: r.left, right: r.right, top: r.top - 230, bottom: r.top - 230, width: 0, height: 0 }, [
    { note: `<b style="color:var(--text);font-size:14px">Update iNOTE</b><br>Perangkat ini: <b>v${APP_VERSION}</b><br>Versi terbaru: <b>v${newestVersion()}</b><br><br>
      • Folder lewat <b>OneDrive</b>: tunggu OneDrive selesai menyinkron, lalu tutup & buka lagi iNOTE.<br>
      • Folder lewat <b>flashdisk</b>: salin ulang folder iNOTE terbaru dari PC, timpa folder lama, lalu buka lagi iNOTE.<br><br>
      Catatan Anda tidak akan hilang.` },
  ]);
}
function renderCredit() {
  const el = $('#sbCredit'); if (!el) return;
  const newer = cmpVersion(newestVersion(), APP_VERSION) > 0;
  el.innerHTML = `iNOTE <span class="ver">v${APP_VERSION}</span> · Created by <b>Ibad.Surachman</b>` +
    (newer ? `<button class="ver-upd" title="Lihat cara update">⬆ Versi baru v${esc(newestVersion())} tersedia</button>` : '');
  const b = $('.ver-upd', el); if (b) b.onclick = showUpdateHelp;
}
/* Rapikan struktur pohon halaman setelah penggabungan. */
function repairTree() {
  const P = db.pages;
  for (const p of Object.values(P)) {
    p.children ||= []; p.font ||= 'sans';
    if (p.secure) { if (!(vault[p.id] && vault[p.id].page === p)) hideBlocks(p, []); }
    else { p.blocks ||= []; if (!p.blocks.length) p.blocks.push(newBlock()); }
    if (p.parentId && !P[p.parentId]) p.parentId = null;
  }
  for (const p of Object.values(P)) p.children = [...new Set(p.children)].filter(c => P[c] && P[c].parentId === p.id && !P[c].deletedAt);
  db.root = [...new Set(db.root)].filter(id => P[id] && !P[id].parentId && !P[id].deletedAt);
  for (const p of Object.values(P)) {
    if (p.deletedAt) continue;
    const list = p.parentId ? P[p.parentId].children : db.root;
    if (!list.includes(p.id)) list.push(p.id);
  }
}
/* Gabungkan data dari Drive (R) ke data lokal. replace=true: pakai data Drive saja. */
function mergeRemote(R, replace) {
  const tomb = { ...(R.tombstones || {}) };
  for (const [k, v] of Object.entries(db.tombstones || {})) tomb[k] = Math.max(tomb[k] || 0, v);
  const pages = {}, rp = R.pages || {};
  const ids = new Set([...(replace ? [] : Object.keys(db.pages)), ...Object.keys(rp)]);
  for (const id of ids) {
    const l = replace ? null : db.pages[id], r = rp[id];
    const p = !l ? r : !r ? l : ((r.mt || 0) > (l.mt || 0) ? r : l);
    if (!p || (tomb[id] && tomb[id] >= (p.mt || 0))) continue;
    pages[id] = p;
  }
  db.pages = pages; db.tombstones = tomb;
  if (replace || (R.metaMt || 0) > (db.metaMt || 0)) {
    db.workspace = R.workspace || db.workspace; db.root = [...(R.root || [])]; db.metaMt = R.metaMt || 0;
  }
  repairTree();
}
function applyRemote(R, replace) {
  const curId = db.current, before = db.pages[curId];
  const histOwner = Object.fromEntries(Object.keys(hist).map(id => [id, db.pages[id]]));
  mergeRemote(R, replace);
  // Halaman terkunci yang diganti versi dari perangkat lain harus dibuka ulang.
  for (const id of Object.keys(vault)) if (db.pages[id] !== vault[id].page) delete vault[id];
  // Halaman yang diganti versi dari perangkat lain: riwayat undo lamanya tidak berlaku lagi.
  for (const id of Object.keys(hist)) if (db.pages[id] !== histOwner[id]) delete hist[id];
  initSnap();
  if (!db.current || !alive(db.current)) db.current = childrenOf(null)[0] || null;
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { }
  if (db.current !== curId || db.pages[db.current] !== before) {
    if (db.current && location.hash.slice(1) !== db.current) history.replaceState(null, '', '#' + db.current);
    renderAll();
  } else { renderSidebar(); renderTopbar(); }
}

async function runSync() {
  if (!syncOn()) return;
  if (!tokenValid()) { setSyncStatus('login'); return; }
  if (!navigator.onLine) { setSyncStatus('offline'); return; }
  if (sync.busy) { sync.again = true; return; }
  sync.busy = true; clearTimeout(sync.t);
  const notify = sync.notifyNext; sync.notifyNext = false; // dipicu Ctrl+S: beri tahu hasilnya
  setSyncStatus('syncing');
  const st = sync.st;
  try {
    saveNow(); clearTimeout(sync.t);
    const start = Date.now();
    const dirty = !st.lastSync || !!db.syncDirty;
    db.syncDirty = false;
    let file = st.fileId ? await drive.meta(st.fileId) : null;
    if (!file) { file = await drive.find(); st.fileId = file ? file.id : null; st.lastRemoteMod = null; }
    if (file && file.modifiedTime !== st.lastRemoteMod) {
      const R = await drive.download(file.id);
      if (R && R.pages) { applyRemote(R, !st.lastSync && db.pristine); noteRemoteVersion(R); }
      st.lastRemoteMod = file.modifiedTime;
    }
    if (dirty || !file) {
      const data = sharedData();
      let res = file ? await drive.update(file.id, data) : null;
      if (!res) res = await drive.create(data);
      st.fileId = res.id; st.lastRemoteMod = res.modifiedTime;
    }
    st.lastSync = start; saveSyncState();
    setSyncStatus('ok');
    if (notify) toast('Tersimpan & tersinkron ke Google Drive ✓');
  } catch (e) {
    console.warn('Sinkronisasi gagal:', e);
    db.syncDirty = true; save();
    setSyncStatus(e.auth ? 'login' : 'error', e.auth ? '' : e.message);
    if (notify) toast(e.auth ? 'Tersimpan di perangkat ini. Sesi Google berakhir, klik Sinkronisasi untuk masuk ulang.' : 'Tersimpan di perangkat ini, tetapi gagal sinkron: ' + e.message);
  } finally {
    sync.busy = false;
    if (sync.again) { sync.again = false; scheduleSync(sync.notifyNext ? 0 : 1500); }
  }
}
function scheduleSync(ms = 4000) {
  if (!syncOn()) return;
  if (!tokenValid()) { if (sync.status !== 'login') setSyncStatus('login'); return; }
  clearTimeout(sync.t); sync.t = setTimeout(runSync, ms);
}

/* Ctrl+S: simpan sekarang + langsung sinkron ke Google Drive (menggantikan "Save page" browser). */
function syncNowFromKey() {
  saveNow();
  if (isFileProto()) { toast('Tersimpan di browser ini. Sinkronisasi hanya tersedia bila dibuka lewat ikon iNOTE.'); return; }
  if (!syncOn()) {
    toast('Tersimpan di perangkat ini. Sinkronisasi Google Drive belum aktif.', 'Aktifkan', () => $('#syncBtn') && $('#syncBtn').click());
    return;
  }
  if (!tokenValid()) {
    if (gisReady()) { toast('Tersimpan. Masuk ke Google untuk menyinkronkan…'); connectDrive(); }
    else { setSyncStatus('login'); toast('Tersimpan di perangkat ini. Klik Sinkronisasi untuk masuk ulang ke Google.'); }
    return;
  }
  if (!navigator.onLine) { setSyncStatus('offline'); toast('Tersimpan di perangkat ini. Sedang offline, akan disinkronkan saat online.'); return; }
  sync.notifyNext = true;
  if (sync.busy) { sync.again = true; return; } // sinkron berikutnya langsung jalan setelah yang ini selesai
  runSync();
}
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.key.toLowerCase() !== 's') return;
  e.preventDefault(); e.stopPropagation();
  if (e.repeat) return;
  syncNowFromKey();
}, true);

function syncPanel(rect) {
  const box = h('div', { class: 'sync-panel' });
  const draw = () => {
    box.innerHTML = '';
    box.append(h('div', { class: 'sp-head', html: icon('cloud') + '<b>Sinkronisasi Google Drive</b>' }));
    if (isFileProto()) {
      box.append(h('p', { class: 'sp-p', html: 'Login Google tidak bisa dilakukan dari file yang dibuka langsung.<br><br>Tutup tab ini, lalu buka aplikasi lewat ikon <b>iNOTE</b> di Desktop (pasang dulu dengan <b>Pasang di PC.bat</b>). Catatan yang sudah ada di sini bisa dipindahkan lewat <b>menu ruang kerja → Ekspor cadangan</b>, lalu <b>Impor cadangan</b> di sana.' }));
      return;
    }
    const st = sync.st;
    if (!syncOn()) {
      box.append(h('p', { class: 'sp-p' }, 'Catatan Anda akan disimpan sebagai file di Google Drive Anda sendiri dan otomatis tersinkron di setiap komputer yang Anda hubungkan.'));
      const steps = h('ol', { class: 'sp-steps' });
      steps.innerHTML = `
        <li>Buka <a href="https://console.cloud.google.com/projectcreate" target="_blank" rel="noopener">Google Cloud Console</a> dan buat proyek baru (misalnya “iNOTE”).</li>
        <li>Aktifkan <a href="https://console.cloud.google.com/apis/library/drive.googleapis.com" target="_blank" rel="noopener">Google Drive API</a> untuk proyek itu.</li>
        <li>Buka <a href="https://console.cloud.google.com/auth/overview" target="_blank" rel="noopener">Google Auth Platform</a> → isi nama aplikasi &amp; email, pilih <b>External</b>. Di bagian <b>Audience → Test users</b>, tambahkan email Google Anda.</li>
        <li>Buka <a href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noopener">Clients</a> → <b>Create client</b> → jenis <b>Web application</b>. Di <b>Authorized JavaScript origins</b> isi alamat di bawah ini, lalu <b>Create</b>.</li>
        <li>Salin <b>Client ID</b> dan tempel di kolom bawah.</li>`;
      const origin = h('div', { class: 'sp-origin' }, h('code', {}, location.origin),
        h('button', { class: 'chip', onclick: () => navigator.clipboard?.writeText(location.origin).then(() => toast('Alamat disalin')) }, 'Salin'));
      const inp = h('input', { class: 'input', placeholder: 'xxxxxxxx.apps.googleusercontent.com', spellcheck: 'false' });
      inp.value = st.clientId || '';
      const go2 = () => {
        const v = inp.value.trim();
        if (!/\.apps\.googleusercontent\.com$/.test(v)) { toast('Client ID harus berakhiran .apps.googleusercontent.com'); inp.focus(); return; }
        if (v !== st.clientId) { st.clientId = v; saveSyncState(); }
        connectDrive();
      };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') go2(); });
      box.append(steps, origin, h('label', { class: 'sp-label' }, 'Client ID'), inp,
        sync.err ? h('div', { class: 'sp-err' }, sync.err) : '',
        h('button', { class: 'btn-primary wide', onclick: go2 }, 'Hubungkan Google Drive'));
      return;
    }
    const s = sync.status;
    const line = h('div', { class: 'sp-status', html: `<i class="sync-dot s-${s}"></i><span>${SYNC_LABEL[s]}</span>` });
    box.append(line);
    if (st.lastSync) box.append(h('div', { class: 'sp-sub' }, 'Terakhir sinkron: ' + ago(st.lastSync)));
    if (sync.err) box.append(h('div', { class: 'sp-err' }, sync.err));
    const acts = h('div', { class: 'sp-acts' });
    if (tokenValid()) acts.append(h('button', { class: 'btn-primary', onclick: () => runSync(), disabled: sync.busy ? true : null }, 'Sinkronkan sekarang'));
    else acts.append(h('button', { class: 'btn-primary', onclick: connectDrive }, 'Masuk ke Google'));
    if (st.fileId) acts.append(h('a', { class: 'chip sp-link', href: `https://drive.google.com/file/d/${st.fileId}/view`, target: '_blank', rel: 'noopener', html: icon('external') + 'Lihat file di Drive' }));
    box.append(acts,
      h('p', { class: 'sp-p small' }, `Catatan Anda disimpan sebagai file ${DRIVE_FILE} di Google Drive Anda dan disinkronkan otomatis setiap ada perubahan. Login Google berlaku ±1 jam; setelah itu klik “Masuk ulang”.`),
      h('button', { class: 'chip sp-disc', onclick: () => { if (confirm('Putuskan sinkronisasi Google Drive di perangkat ini?')) disconnectDrive(); } }, 'Putuskan sinkronisasi'));
  };
  draw();
  sync.panelRefresh = draw;
  popover(rect, box, { onClose: () => { sync.panelRefresh = null; } });
  if (!isFileProto()) loadGis().catch(() => { });
}

function initSync() {
  const btn = $('#syncBtn');
  const sideRect = el => { const r = el.getBoundingClientRect(), sr = $('#sidebar').getBoundingClientRect(); return { left: isMobile() ? r.left : sr.right + 6, right: sr.right, top: r.top, bottom: r.top, width: 0, height: 0 }; };
  btn.addEventListener('click', e => {
    if (syncOn() && sync.status === 'login' && gisReady() && !isFileProto()) { connectDrive(); return; }
    syncPanel(sideRect(e.currentTarget));
  });
  renderSyncBtn();
  if (isFileProto()) return;
  if (syncOn()) {
    loadGis().catch(e => setSyncStatus('error', e.message));
    if (tokenValid()) runSync(); else setSyncStatus('login');
  }
  setInterval(() => { if (syncOn() && tokenValid() && !document.hidden) runSync(); else if (syncOn()) renderSyncBtn(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (syncOn() && tokenValid()) runSync(); });
  addEventListener('online', () => { if (syncOn()) runSync(); });
  addEventListener('offline', () => { if (syncOn()) setSyncStatus('offline'); });
}

/* =========================================================
   Kunci halaman dengan kata sandi
   Isi halaman (blok) dienkripsi AES-GCM 256-bit dengan kunci dari kata sandi
   (PBKDF2-SHA256). Yang disimpan & disinkronkan hanya `p.secure` (teks acak).
   Saat halaman dibuka, blok yang sudah didekripsi hanya ada di memori: properti
   `blocks` dibuat non-enumerable sehingga tidak ikut tersimpan oleh JSON.stringify.
   ========================================================= */
const vault = {}; // id halaman -> { key, plain, seq, page }
const PBKDF2_ITER = 250000;
const hasCrypto = () => !!(window.crypto && crypto.subtle);
const isSealed = p => !!(p && p.secure && !(vault[p.id] && vault[p.id].page === p));
function hideBlocks(p, blocks) { Object.defineProperty(p, 'blocks', { value: blocks, writable: true, enumerable: false, configurable: true }); }
function showBlocks(p, blocks) { Object.defineProperty(p, 'blocks', { value: blocks, writable: true, enumerable: true, configurable: true }); }
function b64(buf) {
  const bytes = new Uint8Array(buf); let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pw, salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: PBKDF2_ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encryptStr(key, str) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(str));
  return { iv: b64(iv), data: b64(ct) };
}
async function decryptStr(key, sec) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(sec.iv) }, key, unb64(sec.data));
  return new TextDecoder().decode(pt);
}
/* Dipanggil dari stampChanges: enkripsi ulang halaman terbuka yang isinya berubah. */
function resealChanged() {
  for (const [id, v] of Object.entries(vault)) {
    const p = db.pages[id];
    if (!p || p !== v.page || !p.secure) { delete vault[id]; continue; }
    const s = JSON.stringify(p.blocks);
    if (s === v.plain) continue;
    v.plain = s; const seq = ++v.seq;
    encryptStr(v.key, s).then(r => { if (seq !== v.seq) return; p.secure = { ...p.secure, iv: r.iv, data: r.data }; save(); });
  }
}
/* Pastikan setiap sub-halaman punya tautan di dalam halaman induknya. */
function relinkChildren(p) {
  const linked = new Set(p.blocks.filter(b => b.type === 'page').map(b => b.pageId));
  childrenOf(p.id).forEach(cid => { if (!linked.has(cid)) insertLinkBlock(p, cid); });
}
async function unlockPage(p, pw) {
  const salt = unb64(p.secure.salt);
  const key = await deriveKey(pw, salt);
  let plain;
  try { plain = await decryptStr(key, p.secure); } catch (e) { return false; }
  let blocks; try { blocks = JSON.parse(plain); } catch (e) { blocks = []; }
  if (!Array.isArray(blocks) || !blocks.length) blocks = [newBlock()];
  hideBlocks(p, blocks);
  vault[p.id] = { key, plain, seq: 0, page: p };
  relinkChildren(p);
  return true;
}
function lockPage(id, silent) {
  const p = db.pages[id]; if (!p || !p.secure || !vault[id]) return;
  saveNow(); // enkripsi perubahan terakhir sebelum kunci dibuang dari memori
  delete hist[id]; // riwayat undo berisi teks asli: buang saat dikunci
  delete vault[id];
  hideBlocks(p, []);
  if (!silent && id === db.current) { renderPage(); renderTopbar(); toast('Halaman dikunci'); }
}
async function setPagePassword(p, pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(pw, salt);
  const plain = JSON.stringify(p.blocks);
  const r = await encryptStr(key, plain);
  p.secure = { v: 1, alg: 'AES-GCM/PBKDF2-SHA256', iter: PBKDF2_ITER, salt: b64(salt), iv: r.iv, data: r.data };
  hideBlocks(p, p.blocks);
  vault[p.id] = { key, plain, seq: 0, page: p };
  touch();
}
function removePagePassword(p) {
  if (!vault[p.id]) return;
  const blocks = p.blocks;
  delete vault[p.id]; delete p.secure;
  showBlocks(p, blocks);
  touch(); renderAll();
  toast('Kata sandi dihapus. Isi halaman tidak lagi dienkripsi.');
}

function lockScreen(p) {
  const box = h('div', { class: 'lock-screen' });
  const inp = h('input', { class: 'input', type: 'password', placeholder: 'Kata sandi', autocomplete: 'current-password' });
  const err = h('div', { class: 'lock-err' });
  const btn = h('button', { class: 'btn-primary' }, 'Buka');
  const tryOpen = async () => {
    if (!inp.value) { inp.focus(); return; }
    if (!hasCrypto()) { err.textContent = 'Browser ini tidak mendukung enkripsi. Buka lewat ikon iNOTE di Desktop.'; return; }
    btn.disabled = true; btn.textContent = 'Membuka…'; err.textContent = '';
    const ok = await unlockPage(p, inp.value);
    if (ok) { if (db.current === p.id) { renderPage(); renderTopbar(); } return; }
    btn.disabled = false; btn.textContent = 'Buka';
    err.textContent = 'Kata sandi salah.'; inp.select();
    box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') tryOpen(); });
  btn.addEventListener('click', tryOpen);
  box.append(
    h('div', { class: 'lock-ic', html: icon('lock') }),
    h('div', { class: 'lock-title' }, 'Halaman ini dikunci'),
    h('div', { class: 'lock-sub' }, 'Masukkan kata sandi untuk melihat isinya.'),
    h('div', { class: 'lock-row' }, inp, btn), err);
  setTimeout(() => inp.focus());
  return box;
}

function passwordDialog(rect, { title, note, confirmLabel, needOld, onSubmit }) {
  const box = h('div', { class: 'pw-pop' });
  const fields = [];
  const mk = (ph, ac) => { const i = h('input', { class: 'input', type: 'password', placeholder: ph, autocomplete: ac }); fields.push(i); return i; };
  const old = needOld ? mk('Kata sandi saat ini', 'current-password') : null;
  const p1 = mk('Kata sandi baru (min. 4 karakter)', 'new-password');
  const p2 = mk('Ulangi kata sandi', 'new-password');
  const err = h('div', { class: 'lock-err' });
  const btn = h('button', { class: 'btn-primary wide' }, confirmLabel);
  let ref;
  const submit = async () => {
    err.textContent = '';
    if (p1.value.length < 4) { err.textContent = 'Kata sandi minimal 4 karakter.'; p1.focus(); return; }
    if (p1.value !== p2.value) { err.textContent = 'Kedua kata sandi tidak sama.'; p2.focus(); return; }
    btn.disabled = true; btn.textContent = 'Memproses…';
    const msg = await onSubmit(p1.value, old && old.value);
    if (msg) { err.textContent = msg; btn.disabled = false; btn.textContent = confirmLabel; return; }
    ref.close();
  };
  fields.forEach(f => f.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); }));
  btn.addEventListener('click', submit);
  box.append(h('div', { class: 'pw-title', html: icon('lock') + esc(title) }), ...fields, err,
    note ? h('div', { class: 'pw-note', html: note }) : '', btn);
  ref = popover(rect, box);
  setTimeout(() => fields[0].focus());
}
function askSetPassword(p, rect) {
  if (!hasCrypto()) { toast('Browser ini tidak mendukung enkripsi. Buka lewat ikon iNOTE di Desktop.'); return; }
  passwordDialog(rect, {
    title: 'Kunci halaman dengan kata sandi', confirmLabel: 'Kunci halaman',
    note: '⚠️ Jika kata sandi lupa, isi halaman <b>tidak bisa dipulihkan</b> oleh siapa pun. Judul &amp; ikon tetap terlihat; sub-halaman tidak ikut terkunci.',
    onSubmit: async pw => { await setPagePassword(p, pw); renderAll(); toast('Halaman dikunci dengan kata sandi'); },
  });
}
function askChangePassword(p, rect) {
  passwordDialog(rect, {
    title: 'Ubah kata sandi', confirmLabel: 'Simpan kata sandi baru', needOld: true,
    onSubmit: async (pw, oldPw) => {
      const key = await deriveKey(oldPw || '', unb64(p.secure.salt));
      try { await decryptStr(key, p.secure); } catch (e) { return 'Kata sandi saat ini salah.'; }
      await setPagePassword(p, pw); toast('Kata sandi diubah');
    },
  });
}
function askRemovePassword(p, rect) {
  passwordDialog(rect, {
    title: 'Hapus kata sandi', confirmLabel: 'Hapus kata sandi', needOld: true,
    onSubmit: async (pw, oldPw) => {
      const key = await deriveKey(oldPw || '', unb64(p.secure.salt));
      try { await decryptStr(key, p.secure); } catch (e) { return 'Kata sandi saat ini salah.'; }
      removePagePassword(p);
    },
  });
}

/* ---------------- Inisialisasi ---------------- */
function init() {
  db = load() || seed();
  const hid = decodeURIComponent(location.hash.slice(1));
  if (hid && db.pages[hid] && alive(hid)) db.current = hid;
  if (!db.current || !alive(db.current)) db.current = childrenOf(null)[0] || null;
  initSnap();
  saveNow();

  $('.ws-chev').innerHTML = icon('chevDown');
  $('#collapseBtn').innerHTML = icon('dblLeft');
  $('#openSidebarBtn').innerHTML = icon('menu');
  $('#searchBtn').innerHTML = icon('search') + '<span>Cari</span><kbd>Ctrl K</kbd>';
  $('#newPageBtn').innerHTML = icon('newpage') + '<span>Halaman baru</span>';
  $('#addRootBtn').innerHTML = icon('plus');
  $('#addPageBottom').innerHTML = icon('plus') + '<span>Tambah halaman</span>';
  $('#templatesBtn').innerHTML = icon('template') + '<span>Templat</span>';
  $('#trashBtn').innerHTML = icon('trash') + '<span>Sampah</span>';
  $('#pageMenuBtn').innerHTML = icon('dots');

  $('#workspaceBtn').addEventListener('click', e => workspaceMenu(e.currentTarget.getBoundingClientRect()));
  $('#collapseBtn').addEventListener('click', () => setSidebar(false));
  $('#openSidebarBtn').addEventListener('click', () => setSidebar(true));
  $('#sbBackdrop').addEventListener('click', () => setSidebar(false));
  $('#searchBtn').addEventListener('click', openSearch);
  $('#themeBtn').addEventListener('click', toggleTheme);
  $('#newPageBtn').addEventListener('click', newRootPage);
  $('#addRootBtn').addEventListener('click', newRootPage);
  $('#addPageBottom').addEventListener('click', newRootPage);
  const sideRect = el => { const r = el.getBoundingClientRect(), sr = $('#sidebar').getBoundingClientRect(); return { left: isMobile() ? r.left : sr.right + 6, right: sr.right, top: r.top, bottom: r.top, width: 0, height: 0 }; };
  $('#templatesBtn').addEventListener('click', e => templatesMenu(sideRect(e.currentTarget)));
  $('#trashBtn').addEventListener('click', e => openTrash(sideRect(e.currentTarget)));
  $('#favBtn').addEventListener('click', () => { const p = cur(); if (!p) return; p.favorite = !p.favorite; save(); renderSidebar(); renderTopbar(); toast(p.favorite ? 'Ditambahkan ke Favorit' : 'Dihapus dari Favorit'); });
  $('#pageMenuBtn').addEventListener('click', e => pageMenu(e.currentTarget.getBoundingClientRect()));
  $('#lockChip').addEventListener('click', () => { const p = cur(); if (!p) return; p.locked = false; touch(); renderPage(); renderTopbar(); toast('Halaman bisa diedit lagi'); });
  $('#pwChip').addEventListener('click', () => { if (db.current) lockPage(db.current); });

  $('#sbResizer').addEventListener('mousedown', e => {
    e.preventDefault();
    const sx = e.clientX, sw = db.sidebarW;
    document.body.classList.add('resizing');
    const mv = ev => { db.sidebarW = Math.max(200, Math.min(480, sw + ev.clientX - sx)); $('#sidebar').style.setProperty('--sbw', db.sidebarW + 'px'); };
    const up = () => { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); document.body.classList.remove('resizing'); save(); };
    document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
  });

  const pg = $('#page');
  pg.addEventListener('input', onInput);
  pg.addEventListener('keydown', onKeyDown);
  pg.addEventListener('paste', onPaste);
  pg.addEventListener('click', onPageClick);
  pg.addEventListener('dragstart', onDragStart);
  pg.addEventListener('dragover', onDragOver);
  pg.addEventListener('drop', onDrop);
  pg.addEventListener('dragend', endDrag);
  pg.addEventListener('mousedown', onXselDown);
  document.addEventListener('mousemove', onXselMove);
  document.addEventListener('mouseup', onXselUp);
  document.addEventListener('mousedown', e => { if (xsel.active && !(e.target.closest && e.target.closest('.pop-back, .sel-toolbar'))) exitXsel(false); }, true);
  pg.addEventListener('focusout', e => { if (slash.open && e.target === slash.field) setTimeout(() => { if (document.activeElement !== slash.field) closeSlash(); }, 120); });
  $('#scroller').addEventListener('scroll', () => { if (toolbar && !toolbar.hidden) updateToolbar(); if (slash.open) closeSlash(); if (linkMenu.el) closeLinkMenu(true); }, { passive: true });

  toolbar = buildToolbar();
  let tbT;
  document.addEventListener('selectionchange', () => { clearTimeout(tbT); tbT = setTimeout(updateToolbar, 80); });
  document.addEventListener('copy', onCopyCut);
  document.addEventListener('cut', onCopyCut);
  document.addEventListener('mousedown', e => {
    if (slash.open && slash.el && !slash.el.contains(e.target)) closeSlash();
    if (linkMenu.el && !linkMenu.el.contains(e.target)) closeLinkMenu(true);
    if (hasBlockSel() && !(bsel.bar && bsel.bar.contains(e.target)) && !e.target.closest('.pop-back')) clearBlockSel();
  });

  document.addEventListener('keydown', e => {
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (!popStack.length && onXselKey(e)) return;
    if (!popStack.length && onBlockSelKey(e)) return;
    const inField = e.target.closest && e.target.closest('input, textarea, [contenteditable="true"], [contenteditable="plaintext-only"]');
    if (mod && !e.shiftKey && !e.altKey && k === 'a' && !inField && !popStack.length && !peek.el && $('#editor')) { e.preventDefault(); selectAllBlocks(); }
    else if (mod && !e.shiftKey && !e.altKey && (k === 'k' || k === 'p')) { e.preventDefault(); openSearch(); }
    else if (mod && e.key === '\\') { e.preventDefault(); setSidebar(!sbOpen()); }
    else if (mod && e.shiftKey && k === 'l') { e.preventDefault(); toggleTheme(); }
    else if (mod && e.altKey && k === 'n') { e.preventDefault(); newRootPage(); }
    else if (e.key === 'Escape' && popStack.length) { e.preventDefault(); popStack[popStack.length - 1](); }
    else if (e.key === 'Escape' && peek.el) { e.preventDefault(); closePeek(); }
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (db.theme === 'system') applyTheme(); });

  if (db.current && location.hash.slice(1) !== db.current) history.replaceState(null, '', '#' + db.current);
  renderAll();
  initSync();
}

init();
