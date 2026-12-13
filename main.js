'use strict';
const { app, BaseWindow, WebContentsView, Menu, session, shell, dialog, ipcMain, screen, protocol, net } = require('electron');
const path = require('path');
const fs = require('fs');

// Dua alat yang dibungkus. File HTML-nya ada di app/tools dan bisa diganti versi baru kapan saja.
const TOOLS = {
  foto: { title: 'Cetak Foto', file: 'cetak-foto.html', key: 'CmdOrCtrl+1' },
  scan: { title: 'Scan Dokumen', file: 'scan-dokumen.html', key: 'CmdOrCtrl+2' },
};
const APP_NAME = 'Bernice Cetak & Scan';
const FONT_DIR = path.join(__dirname, 'app', 'fonts');

/* ---------- pengaturan yang diingat ---------- */
const settingsFile = () => path.join(app.getPath('userData'), 'pengaturan.json');
let settings = {};
function loadSettings() {
  try { settings = JSON.parse(fs.readFileSync(settingsFile(), 'utf8')); } catch { settings = {}; }
  if (!settings.saveDir) settings.saveDir = path.join(app.getPath('downloads'), 'Bernice');
  if (!TOOLS[settings.view]) settings.view = 'foto';
}
function saveSettings() {
  try { fs.writeFileSync(settingsFile(), JSON.stringify(settings, null, 2)); } catch {}
}

// Untuk pengujian: data aplikasi bisa dipindah ke folder lain.
if (process.env.BN_USERDATA) app.setPath('userData', process.env.BN_USERDATA);

/* ---------- satu aplikasi saja yang boleh jalan ---------- */
if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
const views = {};
let current = null;

function layout() {
  if (!win) return;
  const { width, height } = win.getContentBounds();
  for (const v of Object.values(views)) v.setBounds({ x: 0, y: 0, width, height });
}

function show(name) {
  if (!views[name] || !win) return;
  current = name;
  for (const [k, v] of Object.entries(views)) v.setVisible(k === name);
  views[name].webContents.focus();
  win.setTitle(`${TOOLS[name].title} - ${APP_NAME}`);
  settings.view = name;
  saveSettings();
  for (const v of Object.values(views)) v.webContents.send('bn:active', name);
}

function makeView(name) {
  const v = new WebContentsView({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: true,
      spellcheck: false,
      backgroundThrottling: false,
    },
  });
  v.setBackgroundColor('#eef2f1');
  const wc = v.webContents;
  wc.loadFile(path.join(__dirname, 'app', 'tools', TOOLS[name].file), { query: { view: name } });
  // Tautan ke luar dibuka di browser biasa, halaman alat tidak boleh pindah ke situs lain.
  wc.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  wc.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); shell.openExternal(url); } });
  wc.on('page-title-updated', (e) => e.preventDefault());
  wc.on('before-input-event', (e, input) => {
    // Ctrl+Tab untuk pindah alat
    if (input.type === 'keyDown' && input.control && input.key === 'Tab') { e.preventDefault(); show(name === 'foto' ? 'scan' : 'foto'); }
  });
  win.contentView.addChildView(v);
  views[name] = v;
  return v;
}

function createWindow() {
  const wa = screen.getPrimaryDisplay().workAreaSize;
  const b = settings.bounds || { width: Math.min(1500, wa.width), height: Math.min(940, wa.height) };
  win = new BaseWindow({
    ...b,
    minWidth: 1000,
    minHeight: 640,
    title: APP_NAME,
    icon: path.join(__dirname, 'app', 'icon.png'),
    backgroundColor: '#eef2f1',
    autoHideMenuBar: false,
  });
  if (settings.maximized !== false) win.maximize();

  makeView('foto');
  makeView('scan');
  layout();
  show(settings.view);

  win.on('resize', layout);
  win.on('maximize', layout);
  win.on('unmaximize', layout);
  win.on('focus', () => views[current] && views[current].webContents.focus());

  let closing = false;
  win.on('close', async (e) => {
    settings.maximized = win.isMaximized();
    if (!win.isMaximized() && !win.isMinimized()) settings.bounds = win.getBounds();
    saveSettings();
    if (closing) return;
    e.preventDefault();
    let busy = false;
    for (const v of Object.values(views)) {
      try { busy = busy || await v.webContents.executeJavaScript("!!document.querySelector('#phs .ph, #items .it')"); } catch {}
    }
    if (busy) {
      const r = await dialog.showMessageBox(win, {
        type: 'question', buttons: ['Tutup', 'Batal'], defaultId: 1, cancelId: 1,
        title: APP_NAME, message: 'Tutup aplikasi?',
        detail: 'Foto yang sedang dikerjakan akan hilang. File PDF dan JPG yang sudah disimpan tetap aman.',
      });
      if (r.response !== 0) return;
    }
    closing = true;
    win.close();
  });
  win.on('closed', () => { win = null; app.quit(); });
}

/* ---------- penyimpanan file (PDF / JPG) ---------- */
const reserved = new Set();
function uniquePath(dir, name) {
  const ext = path.extname(name), base = path.basename(name, ext) || 'file';
  let p = path.join(dir, base + ext), i = 1;
  while (fs.existsSync(p) || reserved.has(p.toLowerCase())) p = path.join(dir, `${base} (${++i})${ext}`);
  reserved.add(p.toLowerCase());
  return p;
}
function setupDownloads() {
  session.defaultSession.on('will-download', (e, item, wc) => {
    let dir = settings.saveDir;
    try { fs.mkdirSync(dir, { recursive: true }); } catch { dir = app.getPath('downloads'); }
    const p = uniquePath(dir, item.getFilename());
    item.setSavePath(p);
    item.once('done', (_e, state) => {
      reserved.delete(p.toLowerCase());
      if (!wc.isDestroyed()) wc.send('bn:saved', { ok: state === 'completed', path: p, name: path.basename(p), dir });
    });
  });
}

async function chooseFolder() {
  const r = await dialog.showOpenDialog(win, {
    title: 'Pilih folder untuk menyimpan PDF dan JPG',
    defaultPath: settings.saveDir,
    properties: ['openDirectory', 'createDirectory'],
  });
  if (r.canceled || !r.filePaths[0]) return;
  settings.saveDir = r.filePaths[0];
  saveSettings();
  buildMenu();
}
function openFolder() {
  fs.mkdirSync(settings.saveDir, { recursive: true });
  shell.openPath(settings.saveDir);
}

/* ---------- menu ---------- */
function buildMenu() {
  const active = () => views[current] && views[current].webContents;
  const tpl = [
    {
      label: 'Berkas',
      submenu: [
        { label: 'Buka folder hasil', accelerator: 'CmdOrCtrl+Shift+O', click: openFolder },
        { label: 'Ganti folder simpan…', click: chooseFolder },
        { label: `Folder sekarang: ${settings.saveDir}`, enabled: false },
        { type: 'separator' },
        { label: 'Keluar', accelerator: 'Alt+F4', click: () => win && win.close() },
      ],
    },
    {
      label: 'Alat',
      submenu: Object.entries(TOOLS).map(([k, t]) => ({ label: t.title, accelerator: t.key, click: () => show(k) })),
    },
    {
      label: 'Edit',
      submenu: [
        { label: 'Urungkan', role: 'undo' },
        { label: 'Ulangi', role: 'redo' },
        { type: 'separator' },
        { label: 'Potong', role: 'cut' },
        { label: 'Salin', role: 'copy' },
        { label: 'Tempel', role: 'paste' },
        { label: 'Pilih semua', role: 'selectAll' },
      ],
    },
    {
      label: 'Tampilan',
      submenu: [
        { label: 'Perbesar', accelerator: 'CmdOrCtrl+=', click: () => { const w = active(); w && w.setZoomLevel(w.getZoomLevel() + 0.5); } },
        { label: 'Perkecil', accelerator: 'CmdOrCtrl+-', click: () => { const w = active(); w && w.setZoomLevel(w.getZoomLevel() - 0.5); } },
        { label: 'Ukuran normal', accelerator: 'CmdOrCtrl+0', click: () => { const w = active(); w && w.setZoomLevel(0); } },
        { type: 'separator' },
        { label: 'Layar penuh', accelerator: 'F11', click: () => win && win.setFullScreen(!win.isFullScreen()) },
        { type: 'separator' },
        {
          label: 'Mulai ulang alat ini (hapus semua foto)', click: async () => {
            const r = await dialog.showMessageBox(win, { type: 'warning', buttons: ['Mulai ulang', 'Batal'], defaultId: 1, cancelId: 1, message: 'Mulai ulang alat ini?', detail: 'Semua foto yang sedang dikerjakan di alat ini akan dihapus.' });
            if (r.response === 0) active() && active().reload();
          },
        },
      ],
    },
    {
      label: 'Bantuan',
      submenu: [
        {
          label: 'Tentang aplikasi', click: () => dialog.showMessageBox(win, {
            title: APP_NAME, message: APP_NAME,
            detail: `Versi ${app.getVersion()}\nBernice Stationery & Photocopy\n\nCtrl+1  Cetak Foto\nCtrl+2  Scan Dokumen\nCtrl+Tab  Pindah alat\nCtrl+V  Tempel foto (Scan Dokumen)\nCtrl+Shift+O  Buka folder hasil`,
          }),
        },
        { label: 'Alat pengembang', accelerator: 'CmdOrCtrl+Shift+I', click: () => active() && active().toggleDevTools() },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

/* ---------- pesan dari halaman ---------- */
ipcMain.on('bn:switch', (e, name) => show(name));
ipcMain.on('bn:open', (e, p) => { if (typeof p === 'string' && fs.existsSync(p)) shell.openPath(p); });
ipcMain.on('bn:reveal', (e, p) => { if (typeof p === 'string' && fs.existsSync(p)) shell.showItemInFolder(p); });
ipcMain.on('bn:folder', openFolder);
ipcMain.handle('bn:print', (e) => new Promise((resolve) => {
  // Ukuran kertas mengikuti @page di halaman; margin nol supaya ukuran foto/KTP tetap asli.
  e.sender.print({ silent: false, printBackground: true, margins: { marginType: 'none' } }, (ok, reason) => resolve({ ok, reason }));
}));
ipcMain.handle('bn:info', () => ({ saveDir: settings.saveDir, tools: Object.fromEntries(Object.entries(TOOLS).map(([k, t]) => [k, t.title])), view: current }));

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

app.whenReady().then(() => {
  app.setAppUserModelId('id.bernice.cetakscan');
  loadSettings();
  // Font Google diambil dari salinan lokal, jadi aplikasi jalan tanpa internet.
  const TYPES = { '.css': 'text/css', '.woff2': 'font/woff2' };
  protocol.handle('https', (req) => {
    const u = new URL(req.url);
    if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
      const file = u.pathname.startsWith('/css') ? 'fonts.css' : path.basename(u.pathname);
      try {
        const body = fs.readFileSync(path.join(FONT_DIR, file));
        return new Response(body, { headers: { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'access-control-allow-origin': '*' } });
      } catch { return new Response('', { status: 404 }); }
    }
    return net.fetch(req, { bypassCustomProtocolHandlers: true });
  });
  setupDownloads();
  buildMenu();
  createWindow();
});
app.on('window-all-closed', () => app.quit());
