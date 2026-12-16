"use strict";
// Jembatan antara halaman dan aplikasi: tab, pemberitahuan "file tersimpan", dan panel cetak.
// File HTML alat tetap bisa dibuka sendiri; fitur di sini hanya ditambahkan saat berjalan di aplikasi.
const { ipcRenderer, contextBridge, webFrame } = require("electron");

const isTool = location.pathname.startsWith("/tools/");

/* ---------- bahasa ---------- */
let LANG = "id";
try {
  LANG = ipcRenderer.sendSync("bn:lang") === "en" ? "en" : "id";
} catch {}
const EN = LANG === "en";
const MAC = process.platform === "darwin";
const OS = MAC ? "macOS" : "Windows";
// Teks panel cetak dan pemberitahuan. {x} diganti nilai.
const TX = {
  saveFail: ["Gagal menyimpan {name}", "Could not save {name}"],
  saveFailHint: ["Coba lagi, atau ganti folder simpan di menu Berkas.", "Try again, or change the save folder in the File menu."],
  close: ["Tutup", "Close"],
  savedN: ["{n} file tersimpan", "{n} files saved"],
  saved1: ["Tersimpan: {name}", "Saved: {name}"],
  inDir: ["di {dir}", "in {dir}"],
  openFile: ["Buka file", "Open file"],
  reveal: ["Tampilkan di folder", "Show in folder"],
  landscape: [", mendatar", ", landscape"],
  print: ["Cetak", "Print"],
  sheets: ["{n} lembar", "{n} {s}"],
  primary: [" (utama)", " (default)"],
  noPrinter: ["Tidak ada printer yang terpasang di {os}.", "No printers are installed in {os}."],
  paperSize: ["Ukuran kertas", "Paper size"],
  pagesShort: [" ({n} hlm)", " ({n} p.)"],
  multiSize: [
    "Halaman di sini punya {n} ukuran berbeda. Sekali cetak hanya bisa memakai satu ukuran kertas, jadi halaman dengan ukuran lain diperkecil atau diperbesar supaya muat. Agar pas, cetak per ukuran.",
    "The pages here have {n} different sizes. One print job can only use one paper size, so pages of another size are scaled to fit. For an exact fit, print each size separately.",
  ],
  checking: ["Memeriksa ukuran kertas printer…", "Checking the printer's paper sizes…"],
  kind: [
    "<b>Jenis kertas (HVS atau kertas foto) dan kualitas</b> diatur di pengaturan driver printer, lalu tersimpan untuk cetakan berikutnya. Untuk pas foto dan polaroid pilih <b>Photo Paper / Glossy</b> dan kualitas tinggi.",
    "<b>Paper type (plain or photo paper) and quality</b> are set in the printer driver settings, and are kept for the next prints. For ID photos and polaroids choose <b>Photo Paper / Glossy</b> and high quality.",
  ],
  // Di Mac jenis kertas dan kualitas tidak bisa disimpan di printer; dipilih di dialog cetak macOS.
  kindMac: [
    "<b>Jenis kertas (HVS atau kertas foto) dan kualitas</b> dipilih di dialog cetak macOS, bagian <b>Media & Kualitas</b>. Untuk pas foto dan polaroid klik <b>Pakai dialog macOS</b>, lalu pilih <b>Photo Paper / Glossy</b> dan kualitas tinggi.",
    "<b>Paper type (plain or photo paper) and quality</b> are chosen in the macOS print dialog, under <b>Media & Quality</b>. For ID photos and polaroids click <b>Use macOS dialog</b>, then choose <b>Photo Paper / Glossy</b> and high quality.",
  ],
  prefs: ["Buka pengaturan printer…", "Open printer settings…"],
  copies: ["Jumlah salinan", "Copies"],
  winDlgTitle: ["Pakai jendela cetak {os}", "Use the {os} print window"],
  winDlg: ["Pakai dialog {os}", "Use {os} dialog"],
  cancel: ["Batal", "Cancel"],
  noSize: ["Halaman ini tidak menentukan ukuran kertas, jadi ukuran mengikuti pengaturan printer.", "This page does not set a paper size, so the size follows the printer settings."],
  pickPrinter: ["Pilih printer.", "Choose a printer."],
  unknownList: [
    "Kertas {nm} akan diminta ke printer. Daftar ukuran kertas printer ini tidak bisa dibaca, jadi pastikan ukuran itu ada di driver.",
    "The printer will be asked for {nm} paper. This printer's list of paper sizes could not be read, so make sure that size exists in the driver.",
  ],
  hasSize: ["✓ Printer punya ukuran ini (<b>{hit}</b>). Pasang kertas <b>{nm}</b> di printer{land}.", "✓ The printer has this size (<b>{hit}</b>). Load <b>{nm}</b> paper in the printer{land}."],
  landNote: ["; halaman dicetak mendatar", "; the page prints in landscape"],
  noSizeWarn: [
    "⚠ Printer ini <b>tidak punya</b> ukuran {nm}. {os} akan memakai kertas bawaan printer, jadi hasil bisa bergeser atau terpotong. Tambahkan ukuran ini di pengaturan printer (ukuran kustom), atau pilih kertas lain di aplikasi.",
    "⚠ This printer <b>does not have</b> the {nm} size. {os} will use the printer's default paper, so the result may shift or be cut off. Add this size in the printer settings (custom size), or choose another paper in the app.",
  ],
  sending: ["Mengirim…", "Sending…"],
  printFail: ["Gagal mencetak{r}. Periksa printer menyala dan tersambung, lalu coba lagi.", "Could not print{r}. Check that the printer is on and connected, then try again."],
};
const tx = (k, v = {}) => TX[k][EN ? 1 : 0].replace(/\{(\w+)\}/g, (_, n) => (n === "os" ? OS : (v[n] ?? "")));

/* ---------- API untuk halaman ---------- */
contextBridge.exposeInMainWorld("bn", {
  info: () => ipcRenderer.invoke("bn:info"),
  go: (id) => ipcRenderer.send("bn:switch", String(id)),
  folder: () => ipcRenderer.send("bn:folder"),
  lang: LANG,
  onTabs: (cb) => ipcRenderer.on("bn:tabs", (_e, s) => cb(s)),
});
contextBridge.exposeInMainWorld("bnApp", { print: () => openPrint() });

// window.print() di halaman alat diarahkan ke panel cetak aplikasi.
if (isTool) {
  webFrame.executeJavaScript(`(() => {
    window.print = function () {
      return window.bnApp.print().catch(() => {}).finally(() => window.dispatchEvent(new Event('afterprint')));
    };
  })()`);
}

/* ---------- gaya tambahan ---------- */
const CSS = `
.top .logo{display:none!important}
.top .brand>div{border:0!important;padding:0!important}
header .brand>svg{display:none!important}
header .brand>h1{border-left:0!important;padding-left:0!important}
.bn-toast{position:fixed;right:18px;bottom:18px;z-index:9999;max-width:min(460px,calc(100vw - 36px));background:#0F423D;color:#fff;border-left:5px solid #F4B517;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.28);padding:12px 14px;font:14px/1.4 "Segoe UI",system-ui,sans-serif;display:grid;gap:8px;transform:translateY(16px);opacity:0;transition:.18s ease;pointer-events:none}
.bn-toast.on{transform:none;opacity:1;pointer-events:auto}
.bn-toast.err{background:#7a1d12}
.bn-toast b{display:block;font-size:14px}
.bn-toast small{display:block;color:#bcd3cf;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bn-toast .r{display:flex;gap:6px;flex-wrap:wrap}
.bn-toast button,.bn-pp button{all:unset;cursor:pointer;box-sizing:border-box}
.bn-toast button{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:7px;padding:5px 11px;font-size:13px;font-weight:600}
.bn-toast button:hover{background:rgba(255,255,255,.22)}
.bn-toast button.y{background:#F4B517;border-color:#F4B517;color:#0F423D}
.bn-toast .x{margin-left:auto;background:none;border:0;opacity:.7;padding:5px 6px}
.bn-pp{color-scheme:light dark;--t:light-dark(#14211f,#e4efed);--h:light-dark(#0F423D,#F4B517);--m:light-dark(#5f6f6c,#9bb4b0);--l:light-dark(#cdd8d6,#2a4a46);--p:light-dark(#fff,#112c29);position:fixed;inset:0;z-index:10000;background:rgba(10,28,26,.55);display:flex;align-items:center;justify-content:center;font:14px/1.45 "Segoe UI",system-ui,sans-serif;color:var(--t)}
.bn-pp .bx{background:var(--p);border-radius:14px;border-top:5px solid #F4B517;box-shadow:0 20px 60px rgba(0,0,0,.35);width:min(560px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;padding:20px 22px 18px}
.bn-pp h2{margin:0 0 4px;font-size:20px;color:var(--h)}
.bn-pp .sub{color:var(--m);margin:0 0 14px}
.bn-pp label.f{display:grid;gap:5px;margin:0 0 12px;font-weight:600;color:var(--h)}
.bn-pp select,.bn-pp input{font:inherit;color:var(--t);border:1px solid var(--l);border-radius:8px;min-height:38px;padding:0 10px;background:var(--p);width:100%;box-sizing:border-box}
.bn-pp .bn-cp{display:flex;align-items:center;gap:12px;margin:0 0 12px;font-weight:600;color:var(--h)}
.bn-pp .bn-cp input{width:90px}
.bn-pp .st{border-radius:9px;padding:9px 12px;margin:0 0 12px;font-size:13.5px}
.bn-pp .ok{background:light-dark(#e7f4ee,#123d2c);color:light-dark(#11553a,#a7e3c5)}
.bn-pp .warn{background:light-dark(#fff3d6,#3a2e0c);color:light-dark(#6b4a00,#ffd98a)}
.bn-pp .bad{background:light-dark(#fde5e1,#4a1a14);color:light-dark(#7a1d12,#ffb4a8)}
.bn-pp .muted{background:light-dark(#f2f5f4,#183834);color:var(--m)}
.bn-pp .kind{border:1px solid var(--l);border-radius:10px;padding:10px 12px;margin:0 0 14px;font-size:13.5px;color:var(--t)}
.bn-pp .kind b{color:var(--h)}
.bn-pp .lnk{color:var(--h);font-weight:700;text-decoration:underline;margin-top:6px;display:inline-block}
.bn-pp .acts{display:flex;gap:8px;align-items:center;margin-top:6px}
.bn-pp .acts .sp{flex:1}
.bn-pp .b{border:1px solid var(--l);border-radius:8px;padding:9px 16px;font-weight:600;color:var(--h)}
.bn-pp .b:hover{border-color:var(--h)}
.bn-pp .pri{background:#F4B517;border-color:#F4B517;color:#0F423D;padding:9px 26px;font-weight:700}
.bn-pp .ghost{border:0;padding:9px 6px;color:var(--m);text-decoration:underline;font-weight:500}
.bn-pp button:focus-visible{outline:2px solid var(--h);outline-offset:2px}
.bn-pp button[disabled]{opacity:.5;cursor:default}
@media print{.bn-toast,.bn-pp{display:none!important}}
`;

/* ---------- pemberitahuan file tersimpan ---------- */
let toast = null,
  hideT = null,
  batch = [];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function showSaved(d) {
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "bn-toast";
    toast.setAttribute("role", "status");
    document.body.append(toast);
    toast.addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]");
      if (!a) return;
      const last = batch[batch.length - 1];
      if (a.dataset.a === "open" && last) ipcRenderer.send("bn:open", last.path);
      if (a.dataset.a === "reveal" && last) ipcRenderer.send("bn:reveal", last.path);
      if (a.dataset.a === "x") hide();
    });
    toast.addEventListener("mouseenter", () => clearTimeout(hideT));
    toast.addEventListener("mouseleave", () => (hideT = setTimeout(hide, 4000)));
  }
  if (!d.ok) {
    toast.className = "bn-toast err on";
    toast.innerHTML = `<b>${esc(tx("saveFail", { name: d.name }))}</b><small>${tx("saveFailHint")}</small><div class="r"><button data-a="x" class="x">${tx("close")}</button></div>`;
  } else {
    if (!toast.classList.contains("on")) batch = [];
    batch.push(d);
    const n = batch.length;
    toast.className = "bn-toast on";
    toast.innerHTML = `<b>${esc(n > 1 ? tx("savedN", { n }) : tx("saved1", { name: d.name }))}</b><small title="${esc(d.dir)}">${esc(tx("inDir", { dir: d.dir }))}</small>
      <div class="r">${n > 1 ? "" : `<button data-a="open" class="y">${tx("openFile")}</button>`}<button data-a="reveal">${tx("reveal")}</button><button data-a="x" class="x" aria-label="${tx("close")}">✕</button></div>`;
  }
  clearTimeout(hideT);
  hideT = setTimeout(hide, 9000);
}
function hide() {
  if (toast) toast.classList.remove("on");
}
ipcRenderer.on("bn:saved", (_e, d) => showSaved(d));

/* ---------- panel cetak ---------- */
// Nama kertas yang umum di toko fotokopi (mm, tegak).
const PAPERS = [
  ["A3", 297, 420], ["A4", 210, 297], ["A5", 148, 210], ["A6", 105, 148],
  ["F4 / Folio", 215, 330], ["Legal", 215.9, 355.6], ["Letter", 215.9, 279.4],
  ["2R", 63, 89], ["3R", 89, 127], ["4R", 102, 152], ["4D", 102, 136], ["5R", 127, 178],
  ["6R", 152, 203], ["8R", 203, 254], [EN ? "Card / ID" : "Kartu / KTP", 54, 85.6], [EN ? "Square 10×10" : "Kotak 10×10", 100, 100],
];
const cm = (v) => (v / 10).toFixed(1).replace(".", EN ? "." : ",").replace(/[.,]0$/, "");
const near = (a, b, t = 2.6) => Math.abs(a - b) <= t;
function paperName(w, h) {
  const s = Math.min(w, h),
    l = Math.max(w, h);
  const p = PAPERS.find(([, a, b]) => near(s, a) && near(l, b));
  const dim = `${cm(w)} × ${cm(h)} cm`;
  return (p ? `${p[0]} (${dim})` : dim) + (w > h ? tx("landscape") : "");
}
function parseSize(v) {
  const m = String(v || "").match(/([\d.]+)mm\s+([\d.]+)mm/);
  return m ? { w: +m[1], h: +m[2] } : null;
}
// Ukuran kertas dibaca dari aturan @page di halaman (Cetak Foto, Scan Dokumen, Edit PDF memakainya).
function pageSizes() {
  const named = {},
    plain = [];
  for (const sh of document.styleSheets) {
    let rules;
    try {
      rules = sh.cssRules;
    } catch {
      continue;
    }
    for (const r of rules) {
      if (!(r instanceof CSSPageRule)) continue;
      const s = parseSize(r.style.getPropertyValue("size"));
      if (!s) continue;
      if (r.selectorText) named[r.selectorText.trim()] = s;
      else plain.push(s);
    }
  }
  const counts = new Map();
  const add = (s, n = 1) => {
    const k = `${s.w}x${s.h}`;
    const c = counts.get(k) || { ...s, n: 0 };
    c.n += n;
    counts.set(k, c);
  };
  const els = [...document.querySelectorAll("#print img, #print [data-page], #sheets .pgw")];
  let usedNamed = false;
  for (const el of els) {
    const nm = el.style && el.style.page;
    if (nm && named[nm]) {
      add(named[nm]);
      usedNamed = true;
    }
  }
  if (!usedNamed && plain.length) add(plain[plain.length - 1], Math.max(1, els.length));
  return { sizes: [...counts.values()].sort((a, b) => b.n - a.n), pages: Math.max(1, els.length) };
}

let panelOpen = null;
function openPrint() {
  if (panelOpen) return panelOpen;
  panelOpen = new Promise((resolve) => buildPanel(resolve)).finally(() => (panelOpen = null));
  return panelOpen;
}

async function buildPanel(done) {
  const { sizes, pages } = pageSizes();
  let info;
  try {
    info = await ipcRenderer.invoke("bn:printers");
  } catch {
    info = { printers: [], last: "" };
  }
  const printers = info.printers || [];
  const def = printers.find((p) => p.isDefault);
  let printer = (printers.find((p) => p.name === info.last) || def || printers[0] || {}).name || "";
  let size = sizes[0] || null;

  const el = document.createElement("div");
  el.className = "bn-pp";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", tx("print"));
  const sizeOpts = sizes.map((s, i) => `<option value="${i}">${esc(paperName(s.w, s.h))}${sizes.length > 1 ? tx("pagesShort", { n: s.n }) : ""}</option>`).join("");
  el.innerHTML = `<div class="bx">
    <h2>${tx("print")}</h2>
    <p class="sub">${tx("sheets", { n: pages, s: pages === 1 ? "sheet" : "sheets" })}${size ? ` · ${esc(paperName(size.w, size.h))}` : ""}</p>
    ${printers.length ? "" : `<div class="st bad">${tx("noPrinter")}</div>`}
    <label class="f">Printer<select data-k="printer">${printers.map((p) => `<option value="${esc(p.name)}"${p.name === printer ? " selected" : ""}>${esc(p.label)}${p.isDefault ? tx("primary") : ""}</option>`).join("")}</select></label>
    ${sizes.length > 1 ? `<label class="f">${tx("paperSize")}<select data-k="size">${sizeOpts}</select></label><div class="st warn">${tx("multiSize", { n: sizes.length })}</div>` : ""}
    <div class="st muted" data-k="paper">${tx("checking")}</div>
    <div class="kind">${MAC ? tx("kindMac") : `${tx("kind")}<br>
      <button type="button" class="lnk" data-a="prefs">${tx("prefs")}</button>`}</div>
    <label class="bn-cp">${tx("copies")}<input type="number" data-k="copies" min="1" max="99" value="1"></label>
    <div class="st bad" data-k="err" hidden></div>
    <div class="acts"><button type="button" class="b ghost" data-a="dialog" title="${tx("winDlgTitle")}">${tx("winDlg")}</button><span class="sp"></span>
      <button type="button" class="b" data-a="cancel">${tx("cancel")}</button><button type="button" class="b pri" data-a="print">${tx("print")}</button></div>
  </div>`;
  document.body.append(el);
  const q = (s) => el.querySelector(s);
  const prevFocus = document.activeElement;
  q("[data-a=print]").focus();

  let seq = 0;
  async function checkPaper() {
    const box = q("[data-k=paper]");
    const my = ++seq;
    if (!size) {
      box.className = "st muted";
      box.textContent = tx("noSize");
      return;
    }
    if (!printer) {
      box.className = "st muted";
      box.textContent = tx("pickPrinter");
      return;
    }
    box.className = "st muted";
    box.textContent = tx("checking");
    let list = [];
    try {
      list = await ipcRenderer.invoke("bn:paperSizes", printer);
    } catch {}
    if (my !== seq) return;
    const s = Math.min(size.w, size.h),
      l = Math.max(size.w, size.h);
    const hit = list.find((p) => near(Math.min(p.w, p.h), s) && near(Math.max(p.w, p.h), l));
    const nm = paperName(size.w, size.h);
    if (!list.length) {
      box.className = "st muted";
      box.textContent = tx("unknownList", { nm });
    } else if (hit) {
      box.className = "st ok";
      box.innerHTML = tx("hasSize", { hit: esc(hit.name), nm: esc(nm.replace(tx("landscape"), "")), land: size.w > size.h ? tx("landNote") : "" });
    } else {
      box.className = "st warn";
      box.innerHTML = tx("noSizeWarn", { nm: esc(nm) });
    }
  }
  checkPaper();

  const close = (r) => {
    document.removeEventListener("keydown", onKey, true);
    el.remove();
    if (prevFocus && prevFocus.focus) prevFocus.focus();
    done(r);
  };
  const onKey = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close({ ok: false, reason: "cancelled" });
    }
  };
  document.addEventListener("keydown", onKey, true);

  el.addEventListener("change", (e) => {
    const k = e.target.dataset.k;
    if (k === "printer") {
      printer = e.target.value;
      checkPaper();
    }
    if (k === "size") {
      size = sizes[+e.target.value];
      checkPaper();
    }
  });
  el.addEventListener("click", async (e) => {
    if (e.target === el) return close({ ok: false, reason: "cancelled" });
    const a = e.target.closest("[data-a]");
    if (!a) return;
    const act = a.dataset.a;
    if (act === "cancel") return close({ ok: false, reason: "cancelled" });
    if (act === "prefs") return ipcRenderer.send("bn:printerPrefs", printer);
    if (act === "print" || act === "dialog") {
      if (act === "print" && !printer) return;
      const copies = Math.max(1, Math.min(99, +q("[data-k=copies]").value || 1));
      for (const b of el.querySelectorAll("button")) b.disabled = true;
      a.textContent = tx("sending");
      el.style.display = "none"; // panel tidak ikut tercetak, dan dialog Windows tidak tertutup panel
      const r = await ipcRenderer.invoke("bn:print", {
        printer,
        copies,
        dialog: act === "dialog",
        w: size ? size.w : 0,
        h: size ? size.h : 0,
      });
      if (r.ok || r.reason === "cancelled" || act === "dialog") return close(r);
      el.style.display = "";
      for (const b of el.querySelectorAll("button")) b.disabled = false;
      a.textContent = tx("print");
      const er = q("[data-k=err]");
      er.hidden = false;
      er.textContent = tx("printFail", { r: r.reason ? ` (${r.reason})` : "" });
    }
  });
}

window.addEventListener("DOMContentLoaded", () => {
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.append(style);
});
