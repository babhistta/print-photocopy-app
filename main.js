"use strict";
const {
  app,
  BaseWindow,
  WebContentsView,
  Menu,
  session,
  shell,
  dialog,
  ipcMain,
  screen,
  protocol,
  net,
  nativeTheme,
} = require("electron");
const path = require("path");
const fs = require("fs");
const { execFile, spawn } = require("child_process");

// Halaman aplikasi dibuka lewat app://bernice/... supaya modul, wasm, dan model bisa dimuat (tidak bisa lewat file://).
protocol.registerSchemesAsPrivileged([
  {
    scheme: "app",
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: true },
  },
]);

const APP_NAME = "Bernice Cetak & Scan";
const APP_DIR = path.join(__dirname, "app");
const FONT_DIR = path.join(APP_DIR, "fonts");
const BASE = "app://bernice/";
const BAR_H = 56;

// Urutan tab di bagian atas jendela. Judul: [Indonesia, Inggris].
const TABS = [
  { id: "home", titles: ["Beranda", "Home"], url: "home.html", key: "Alt+Home" },
  { id: "pas", titles: ["Pas Foto", "ID Photo"], url: "tools/cetak-foto.html?mode=pas", key: "CmdOrCtrl+1" },
  { id: "pol", titles: ["Polaroid", "Polaroid"], url: "tools/cetak-foto.html?mode=pol", key: "CmdOrCtrl+2" },
  { id: "foto", titles: ["Cetak Foto", "Photo Print"], url: "tools/cetak-foto.html?mode=foto", key: "CmdOrCtrl+3" },
  { id: "scan", titles: ["Scan Dokumen", "Scan Document"], url: "tools/scan-dokumen.html", key: "CmdOrCtrl+4" },
  { id: "pdf", titles: ["Edit PDF", "Edit PDF"], url: "tools/pdf.html", key: "CmdOrCtrl+5" },
];
const TAB = Object.fromEntries(TABS.map((t) => [t.id, t]));
const title = (id) => TAB[id].titles[settings.lang === "en" ? 1 : 0];

/* ---------- teks menu dan dialog: [Indonesia, Inggris] ---------- */
const TX = {
  file: ["Berkas", "File"],
  openFolder: ["Buka folder hasil", "Open output folder"],
  chooseFolder: ["Ganti folder simpan…", "Change save folder…"],
  folderNow: ["Folder sekarang: {d}", "Current folder: {d}"],
  quit: ["Keluar", "Exit"],
  services: ["Layanan", "Services"],
  edit: ["Edit", "Edit"],
  undo: ["Urungkan", "Undo"],
  redo: ["Ulangi", "Redo"],
  cut: ["Potong", "Cut"],
  copy: ["Salin", "Copy"],
  paste: ["Tempel", "Paste"],
  selectAll: ["Pilih semua", "Select all"],
  view: ["Tampilan", "View"],
  zoomIn: ["Perbesar", "Zoom in"],
  zoomOut: ["Perkecil", "Zoom out"],
  zoomReset: ["Ukuran normal", "Actual size"],
  fullscreen: ["Layar penuh", "Full screen"],
  theme: ["Tema", "Theme"],
  themeSystem: ["Ikuti Windows", "Follow Windows"],
  themeLight: ["Terang", "Light"],
  themeDark: ["Gelap", "Dark"],
  language: ["Bahasa", "Language"],
  restart: ["Mulai ulang layanan ini (hapus semua pekerjaan)", "Restart this service (clears all work)"],
  restartBtn: ["Mulai ulang", "Restart"],
  cancel: ["Batal", "Cancel"],
  restartMsg: ["Mulai ulang layanan ini?", "Restart this service?"],
  restartDetail: ["Semua foto atau file yang sedang dikerjakan di layanan ini akan dihapus.", "All photos or files you are working on in this service will be cleared."],
  help: ["Bantuan", "Help"],
  about: ["Tentang aplikasi", "About"],
  devtools: ["Alat pengembang", "Developer tools"],
  version: ["Versi {v}", "Version {v}"],
  keysTail: [
    "Ctrl+Tab  Pindah tab\nCtrl+V  Tempel foto (Scan Dokumen)\nCtrl+Shift+O  Buka folder hasil",
    "Ctrl+Tab  Switch tab\nCtrl+V  Paste photo (Scan Document)\nCtrl+Shift+O  Open output folder",
  ],
  closeBtn: ["Tutup", "Close"],
  closeMsg: ["Tutup aplikasi?", "Close the app?"],
  closeDetail: [
    "Pekerjaan di {list} akan hilang. File PDF dan JPG yang sudah disimpan tetap aman.",
    "Work in {list} will be lost. PDF and JPG files you already saved are safe.",
  ],
  folderTitle: ["Pilih folder untuk menyimpan PDF dan JPG", "Choose a folder for saving PDF and JPG files"],
  langMsg: ["Ganti bahasa sekarang?", "Change the language now?"],
  langDetail: [
    "Layanan {list} masih berisi pekerjaan. Untuk memakai bahasa baru, layanan itu harus dimuat ulang dan pekerjaannya akan hilang.\n\nPilih Nanti untuk tetap bekerja; bahasa baru dipakai di layanan itu saat aplikasi dibuka lagi.",
    "{list} still has work in progress. To use the new language, it must be reloaded and the work will be lost.\n\nChoose Later to keep working; the new language is used there the next time the app opens.",
  ],
  reloadNow: ["Muat ulang sekarang", "Reload now"],
  later: ["Nanti", "Later"],
};
const tx = (k, v = {}) => TX[k][settings.lang === "en" ? 1 : 0].replace(/\{(\w+)\}/g, (_, n) => v[n] ?? "");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".pfb": "application/octet-stream",
  ".bcmap": "application/octet-stream",
  ".icc": "application/octet-stream",
  ".tflite": "application/octet-stream",
};

/* ---------- pengaturan yang diingat ---------- */
if (process.env.BN_USERDATA) app.setPath("userData", process.env.BN_USERDATA); // untuk pengujian
const settingsFile = () => path.join(app.getPath("userData"), "pengaturan.json");
let settings = {};
function loadSettings() {
  try {
    settings = JSON.parse(fs.readFileSync(settingsFile(), "utf8"));
  } catch {
    settings = {};
  }
  if (!settings.saveDir) settings.saveDir = path.join(app.getPath("downloads"), "Bernice");
  if (!TAB[settings.view]) settings.view = "home";
  if (!settings.print) settings.print = {};
  if (!["id", "en"].includes(settings.lang)) settings.lang = "id";
  if (!["system", "light", "dark"].includes(settings.theme)) settings.theme = "system";
}
function saveSettings() {
  try {
    fs.writeFileSync(settingsFile(), JSON.stringify(settings, null, 2));
  } catch {}
}

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
let bar = null;
const views = {};
let current = null;

function layout() {
  if (!win) return;
  const { width, height } = win.getContentBounds();
  if (bar) bar.setBounds({ x: 0, y: 0, width, height: BAR_H });
  for (const v of Object.values(views)) v.setBounds({ x: 0, y: BAR_H, width, height: Math.max(0, height - BAR_H) });
}

const webPrefs = () => ({
  preload: path.join(__dirname, "preload.js"),
  contextIsolation: true,
  sandbox: true,
  spellcheck: false,
  backgroundThrottling: false,
});

function guard(wc) {
  // Tautan ke luar dibuka di browser biasa; halaman aplikasi tidak boleh pindah ke situs lain.
  wc.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  wc.on("will-navigate", (e, url) => {
    if (!url.startsWith(BASE)) {
      e.preventDefault();
      if (/^https?:/i.test(url)) shell.openExternal(url);
    }
  });
  wc.on("page-title-updated", (e) => e.preventDefault());
  wc.on("before-input-event", (e, input) => {
    // Ctrl+Tab / Ctrl+Shift+Tab untuk pindah tab
    if (input.type === "keyDown" && input.control && input.key === "Tab") {
      e.preventDefault();
      const i = TABS.findIndex((t) => t.id === current);
      show(TABS[(i + (input.shift ? TABS.length - 1 : 1)) % TABS.length].id);
    }
  });
}

function ensureView(id) {
  if (views[id]) return views[id];
  const v = new WebContentsView({ webPreferences: webPrefs() });
  v.setBackgroundColor("#0000");
  guard(v.webContents);
  v.webContents.loadURL(BASE + TAB[id].url);
  v.setVisible(false);
  win.contentView.addChildView(v);
  views[id] = v;
  layout();
  return v;
}

const viewIdOf = (wc) => Object.keys(views).find((k) => views[k].webContents === wc);

function sendTabs() {
  if (bar) bar.webContents.send("bn:tabs", { active: current, opened: Object.keys(views) });
}

function show(id) {
  if (!TAB[id] || !win) return;
  ensureView(id);
  current = id;
  for (const [k, v] of Object.entries(views)) v.setVisible(k === id);
  views[id].webContents.focus();
  setWinTitle();
  settings.view = id;
  saveSettings();
  sendTabs();
}

function setWinTitle() {
  if (win && current) win.setTitle(current === "home" ? APP_NAME : `${title(current)} - ${APP_NAME}`);
}

/* ---------- tema ---------- */
const isDark = () => nativeTheme.shouldUseDarkColors;
function applyTheme() {
  nativeTheme.themeSource = settings.theme;
  if (win) win.setBackgroundColor(isDark() ? "#0a1c1a" : "#eef2f1");
  if (bar) bar.setBackgroundColor(isDark() ? "#112c29" : "#ffffff");
}
function setTheme(t) {
  settings.theme = t;
  saveSettings();
  applyTheme();
  buildMenu();
}
nativeTheme.on("updated", () => {
  if (win) win.setBackgroundColor(isDark() ? "#0a1c1a" : "#eef2f1");
  if (bar) bar.setBackgroundColor(isDark() ? "#112c29" : "#ffffff");
});

/* ---------- bahasa ---------- */
// Layanan yang masih berisi pekerjaan (foto atau file yang belum ditutup).
async function busyTabs() {
  const busy = [];
  for (const [id, v] of Object.entries(views)) {
    try {
      const has = await v.webContents.executeJavaScript(
        "typeof window.bnHasWork==='function'?!!window.bnHasWork():!!document.querySelector('#phs .ph, #items .it')",
      );
      if (has) busy.push(id);
    } catch {}
  }
  return busy;
}
async function setLang(l) {
  if (settings.lang === l) return;
  settings.lang = l;
  saveSettings();
  buildMenu();
  setWinTitle();
  const busy = await busyTabs();
  let reloadBusy = true;
  if (busy.length) {
    const r = await dialog.showMessageBox(win, {
      type: "question",
      buttons: [tx("reloadNow"), tx("later")],
      defaultId: 1,
      cancelId: 1,
      title: APP_NAME,
      message: tx("langMsg"),
      detail: tx("langDetail", { list: busy.map(title).join(", ") }),
    });
    reloadBusy = r.response === 0;
  }
  if (bar) bar.webContents.reload();
  for (const [id, v] of Object.entries(views)) if (reloadBusy || !busy.includes(id)) v.webContents.reload();
}

function createWindow() {
  const wa = screen.getPrimaryDisplay().workAreaSize;
  const b = settings.bounds || { width: Math.min(1500, wa.width), height: Math.min(940, wa.height) };
  win = new BaseWindow({
    ...b,
    minWidth: 1000,
    minHeight: 640,
    title: APP_NAME,
    icon: path.join(APP_DIR, "icon.png"),
    backgroundColor: isDark() ? "#0a1c1a" : "#eef2f1",
    autoHideMenuBar: false,
  });
  if (settings.maximized !== false) win.maximize();

  bar = new WebContentsView({ webPreferences: webPrefs() });
  bar.setBackgroundColor(isDark() ? "#112c29" : "#ffffff");
  guard(bar.webContents);
  bar.webContents.loadURL(BASE + "shell.html");
  bar.webContents.on("did-finish-load", sendTabs);
  win.contentView.addChildView(bar);

  layout();
  show(settings.view);

  win.on("resize", layout);
  win.on("maximize", layout);
  win.on("unmaximize", layout);
  win.on("focus", () => views[current] && views[current].webContents.focus());

  let closing = false;
  win.on("close", async (e) => {
    settings.maximized = win.isMaximized();
    if (!win.isMaximized() && !win.isMinimized()) settings.bounds = win.getBounds();
    saveSettings();
    if (closing) return;
    e.preventDefault();
    const busy = await busyTabs();
    if (busy.length) {
      const r = await dialog.showMessageBox(win, {
        type: "question",
        buttons: [tx("closeBtn"), tx("cancel")],
        defaultId: 1,
        cancelId: 1,
        title: APP_NAME,
        message: tx("closeMsg"),
        detail: tx("closeDetail", { list: busy.map(title).join(", ") }),
      });
      if (r.response !== 0) return;
    }
    closing = true;
    win.close();
  });
  win.on("closed", () => {
    win = null;
    app.quit();
  });
}

/* ---------- penyimpanan file (PDF / JPG) ---------- */
const reserved = new Set();
function uniquePath(dir, name) {
  const ext = path.extname(name),
    base = path.basename(name, ext) || "file";
  let p = path.join(dir, base + ext),
    i = 1;
  while (fs.existsSync(p) || reserved.has(p.toLowerCase())) p = path.join(dir, `${base} (${++i})${ext}`);
  reserved.add(p.toLowerCase());
  return p;
}
function setupDownloads() {
  session.defaultSession.on("will-download", (e, item, wc) => {
    let dir = settings.saveDir;
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch {
      dir = app.getPath("downloads");
    }
    const p = uniquePath(dir, item.getFilename());
    item.setSavePath(p);
    item.once("done", (_e, state) => {
      reserved.delete(p.toLowerCase());
      if (!wc.isDestroyed()) wc.send("bn:saved", { ok: state === "completed", path: p, name: path.basename(p), dir });
    });
  });
}
async function chooseFolder() {
  const r = await dialog.showOpenDialog(win, {
    title: tx("folderTitle"),
    defaultPath: settings.saveDir,
    properties: ["openDirectory", "createDirectory"],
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

/* ---------- cetak ---------- */
// Daftar ukuran kertas yang dimiliki driver printer (dibaca dari Windows), dalam mm.
const paperCache = new Map();
function paperSizes(printer) {
  if (process.platform !== "win32" || !printer) return Promise.resolve([]);
  if (paperCache.has(printer)) return Promise.resolve(paperCache.get(printer));
  const ps = [
    "$ErrorActionPreference='Stop';",
    "Add-Type -AssemblyName System.Drawing;",
    "$s=New-Object System.Drawing.Printing.PrinterSettings;",
    "$s.PrinterName=$env:BN_PRINTER;",
    "$s.PaperSizes|ForEach-Object{'{0}|{1}|{2}' -f $_.PaperName,$_.Width,$_.Height}",
  ].join("");
  return new Promise((resolve) => {
    execFile(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", ps],
      { env: { ...process.env, BN_PRINTER: printer }, windowsHide: true, timeout: 20000 },
      (err, out) => {
        const list = err
          ? []
          : String(out)
              .split(/\r?\n/)
              .map((l) => l.split("|"))
              .filter((a) => a.length === 3 && +a[1] > 0 && +a[2] > 0)
              .map(([name, w, h]) => ({ name, w: +(w * 0.254).toFixed(1), h: +(h * 0.254).toFixed(1) }));
        if (list.length) paperCache.set(printer, list);
        resolve(list);
      },
    );
  });
}

ipcMain.handle("bn:printers", async (e) => {
  const list = await e.sender.getPrintersAsync();
  const id = viewIdOf(e.sender);
  return {
    printers: list.map((p) => ({ name: p.name, label: p.displayName || p.name, isDefault: !!p.isDefault })),
    last: (settings.print[id] || {}).printer || "",
    tool: id,
  };
});
ipcMain.handle("bn:paperSizes", (e, printer) => paperSizes(String(printer || "")));
ipcMain.handle("bn:print", (e, o = {}) => {
  const id = viewIdOf(e.sender);
  if (id && o.printer) {
    settings.print[id] = { printer: o.printer };
    saveSettings();
  }
  const opts = { silent: !o.dialog, printBackground: true, margins: { marginType: "none" } };
  if (o.printer) opts.deviceName = o.printer;
  if (o.copies > 1) opts.copies = Math.min(99, Math.round(o.copies));
  if (o.w > 0 && o.h > 0) {
    // Ukuran kertas selalu dikirim tegak (lebar < tinggi); halaman mendatar memakai landscape.
    // Hasil uji: ukuran mendatar yang dikirim langsung membuat printer kembali ke kertas bawaannya.
    const s = Math.min(o.w, o.h),
      l = Math.max(o.w, o.h);
    opts.pageSize = { width: Math.round(s * 1000), height: Math.round(l * 1000) };
    opts.landscape = o.w > o.h;
  }
  return new Promise((resolve) => e.sender.print(opts, (ok, reason) => resolve({ ok, reason: reason || "" })));
});
ipcMain.on("bn:printerPrefs", (e, printer) => {
  // Membuka "Printing Preferences" driver: jenis kertas (biasa / foto glossy) dan kualitas dipilih di sini.
  if (process.platform !== "win32" || typeof printer !== "string" || !printer) return;
  spawn("rundll32.exe", ["printui.dll,PrintUIEntry", "/e", "/n", printer], { detached: true, stdio: "ignore" }).unref();
});

/* ---------- menu ---------- */
function buildMenu() {
  const active = () => views[current] && views[current].webContents;
  const tpl = [
    {
      label: tx("file"),
      submenu: [
        { label: tx("openFolder"), accelerator: "CmdOrCtrl+Shift+O", click: openFolder },
        { label: tx("chooseFolder"), click: chooseFolder },
        { label: tx("folderNow", { d: settings.saveDir }), enabled: false },
        { type: "separator" },
        { label: tx("quit"), accelerator: "Alt+F4", click: () => win && win.close() },
      ],
    },
    {
      label: tx("services"),
      submenu: TABS.map((t) => ({ label: title(t.id), accelerator: t.key, click: () => show(t.id) })),
    },
    {
      label: tx("edit"),
      submenu: [
        { label: tx("undo"), role: "undo" },
        { label: tx("redo"), role: "redo" },
        { type: "separator" },
        { label: tx("cut"), role: "cut" },
        { label: tx("copy"), role: "copy" },
        { label: tx("paste"), role: "paste" },
        { label: tx("selectAll"), role: "selectAll" },
      ],
    },
    {
      label: tx("view"),
      submenu: [
        {
          label: tx("theme"),
          submenu: [
            ["system", tx("themeSystem")],
            ["light", tx("themeLight")],
            ["dark", tx("themeDark")],
          ].map(([v, label]) => ({ label, type: "radio", checked: settings.theme === v, click: () => setTheme(v) })),
        },
        {
          // Nama bahasa ditulis dalam bahasanya sendiri, supaya tetap terbaca kalau salah pilih.
          label: settings.lang === "en" ? "Language / Bahasa" : "Bahasa / Language",
          submenu: [
            ["id", "Bahasa Indonesia"],
            ["en", "English"],
          ].map(([v, label]) => ({ label, type: "radio", checked: settings.lang === v, click: () => setLang(v) })),
        },
        { type: "separator" },
        { label: tx("zoomIn"), accelerator: "CmdOrCtrl+=", click: () => { const w = active(); w && w.setZoomLevel(w.getZoomLevel() + 0.5); } },
        { label: tx("zoomOut"), accelerator: "CmdOrCtrl+-", click: () => { const w = active(); w && w.setZoomLevel(w.getZoomLevel() - 0.5); } },
        { label: tx("zoomReset"), accelerator: "CmdOrCtrl+0", click: () => { const w = active(); w && w.setZoomLevel(0); } },
        { type: "separator" },
        { label: tx("fullscreen"), accelerator: "F11", click: () => win && win.setFullScreen(!win.isFullScreen()) },
        { type: "separator" },
        {
          label: tx("restart"),
          click: async () => {
            const r = await dialog.showMessageBox(win, {
              type: "warning",
              buttons: [tx("restartBtn"), tx("cancel")],
              defaultId: 1,
              cancelId: 1,
              message: tx("restartMsg"),
              detail: tx("restartDetail"),
            });
            if (r.response === 0) active() && active().reload();
          },
        },
      ],
    },
    {
      label: tx("help"),
      submenu: [
        {
          label: tx("about"),
          click: () =>
            dialog.showMessageBox(win, {
              title: APP_NAME,
              message: APP_NAME,
              detail:
                `${tx("version", { v: app.getVersion() })}\nBernice Stationery & Photocopy\n\n` +
                TABS.filter((t) => t.id !== "home").map((t) => `${t.key.replace("CmdOrCtrl", "Ctrl")}  ${title(t.id)}`).join("\n") +
                "\n" +
                tx("keysTail"),
            }),
        },
        { label: tx("devtools"), accelerator: "CmdOrCtrl+Shift+I", click: () => active() && active().toggleDevTools() },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

/* ---------- pesan dari halaman ---------- */
ipcMain.on("bn:switch", (e, id) => show(id));
ipcMain.on("bn:open", (e, p) => { if (typeof p === "string" && fs.existsSync(p)) shell.openPath(p); });
ipcMain.on("bn:reveal", (e, p) => { if (typeof p === "string" && fs.existsSync(p)) shell.showItemInFolder(p); });
ipcMain.on("bn:folder", openFolder);
ipcMain.on("bn:lang", (e) => (e.returnValue = settings.lang || "id"));
ipcMain.handle("bn:info", (e) => ({
  saveDir: settings.saveDir,
  tabs: TABS.map(({ id, key }) => ({ id, title: title(id), key: key.replace("CmdOrCtrl", "Ctrl") })),
  view: viewIdOf(e.sender) || null,
  active: current,
}));

app.on("second-instance", () => {
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});

app.whenReady().then(() => {
  app.setAppUserModelId("id.bernice.cetakscan");
  loadSettings();
  nativeTheme.themeSource = settings.theme;

  // app://bernice/<path> -> file di folder app/
  protocol.handle("app", (req) => {
    const u = new URL(req.url);
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, "");
    const file = path.normalize(path.join(APP_DIR, rel));
    if (!file.startsWith(APP_DIR + path.sep)) return new Response("", { status: 403 });
    try {
      const body = fs.readFileSync(file);
      return new Response(body, { headers: { "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" } });
    } catch {
      return new Response("", { status: 404 });
    }
  });

  // Font Google diambil dari salinan lokal, jadi aplikasi jalan tanpa internet.
  const TYPES = { ".css": "text/css", ".woff2": "font/woff2" };
  protocol.handle("https", (req) => {
    const u = new URL(req.url);
    if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") {
      const file = u.pathname.startsWith("/css") ? "fonts.css" : path.basename(u.pathname);
      try {
        const body = fs.readFileSync(path.join(FONT_DIR, file));
        return new Response(body, {
          headers: { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "access-control-allow-origin": "*" },
        });
      } catch {
        return new Response("", { status: 404 });
      }
    }
    return net.fetch(req, { bypassCustomProtocolHandlers: true });
  });

  setupDownloads();
  buildMenu();
  createWindow();
});
app.on("window-all-closed", () => app.quit());
