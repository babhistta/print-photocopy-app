'use strict';
// Menambahkan tombol pindah alat dan pemberitahuan "file tersimpan" ke halaman HTML asli,
// tanpa mengubah file HTML-nya. Jadi file HTML bisa diganti versi baru kapan saja.
const { ipcRenderer, contextBridge, webFrame } = require('electron');

// window.print() bawaan membuat halaman macet di aplikasi desktop, jadi diarahkan ke
// fungsi cetak Electron (dialog cetak Windows, tanpa margin, warna latar ikut tercetak).
contextBridge.exposeInMainWorld('bnApp', {
  print: () => ipcRenderer.invoke('bn:print'),
});
webFrame.executeJavaScript(`(() => {
  window.print = function () {
    window.bnApp.print().catch(() => {}).finally(() => window.dispatchEvent(new Event('afterprint')));
  };
})()`);

const me = new URLSearchParams(location.search).get('view');

const CSS = `
.bn-sw{display:flex;align-items:center;gap:2px;background:#eaf0ef;border-radius:10px;padding:3px;margin:0 6px;font-family:"Segoe UI",system-ui,sans-serif}
.bn-sw button{all:unset;cursor:pointer;display:flex;align-items:center;gap:7px;font-size:13px;font-weight:600;color:#0F423D;padding:7px 12px;border-radius:7px;white-space:nowrap;line-height:1.2}
.bn-sw button:hover{background:#dfe8e6}
.bn-sw button[aria-current=page]{background:#0F423D;color:#fff;cursor:default}
.bn-sw button:focus-visible{outline:2px solid #F4B517;outline-offset:1px}
.bn-sw svg{width:16px;height:16px;flex:none}
.bn-sw kbd{font:11px "Segoe UI",sans-serif;opacity:.6}
.bn-toast{position:fixed;right:18px;bottom:18px;z-index:9999;max-width:min(460px,calc(100vw - 36px));background:#0F423D;color:#fff;border-left:5px solid #F4B517;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.28);padding:12px 14px;font:14px/1.4 "Segoe UI",system-ui,sans-serif;display:grid;gap:8px;transform:translateY(16px);opacity:0;transition:.18s ease}
.bn-toast.on{transform:none;opacity:1}
.bn-toast.err{background:#7a1d12}
.bn-toast b{display:block;font-size:14px}
.bn-toast small{display:block;color:#bcd3cf;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bn-toast .r{display:flex;gap:6px;flex-wrap:wrap}
.bn-toast button{all:unset;cursor:pointer;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:7px;padding:5px 11px;font-size:13px;font-weight:600}
.bn-toast button:hover{background:rgba(255,255,255,.22)}
.bn-toast button.y{background:#F4B517;border-color:#F4B517;color:#0F423D}
.bn-toast .x{margin-left:auto;background:none;border:0;opacity:.7;padding:5px 6px}
@media print{.bn-sw,.bn-toast{display:none!important}}
`;

const ICON = {
  foto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="15.5" cy="9" r="1.8"/><path d="M3 17l5-5 4 4 3-3 6 6"/></svg>',
  scan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M3 12h18"/></svg>',
};

function addSwitcher(info) {
  const header = document.querySelector('header');
  if (!header || header.querySelector('.bn-sw')) return;
  const nav = document.createElement('nav');
  nav.className = 'bn-sw';
  nav.setAttribute('aria-label', 'Pilih alat');
  const keys = { foto: 'Ctrl+1', scan: 'Ctrl+2' };
  nav.innerHTML = Object.entries(info.tools).map(([k, t]) =>
    `<button type="button" data-bn="${k}" title="${t} (${keys[k] || ''})"${k === me ? ' aria-current="page"' : ''}>${ICON[k] || ''}${t}</button>`).join('');
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bn]');
    if (b && b.dataset.bn !== me) ipcRenderer.send('bn:switch', b.dataset.bn);
  });
  const brand = header.querySelector('.brand');
  if (brand) brand.after(nav); else header.prepend(nav);
  // Cetak Foto menyimpan tinggi header di --hh; hitung ulang setelah tombol ditambahkan.
  dispatchEvent(new Event('resize'));
}

/* ---------- pemberitahuan file tersimpan ---------- */
let toast = null, hideT = null, batch = [];
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function showSaved(d) {
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'bn-toast';
    toast.setAttribute('role', 'status');
    document.body.append(toast);
    toast.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      const last = batch[batch.length - 1];
      if (a.dataset.a === 'open' && last) ipcRenderer.send('bn:open', last.path);
      if (a.dataset.a === 'reveal' && last) ipcRenderer.send('bn:reveal', last.path);
      if (a.dataset.a === 'x') hide();
    });
    toast.addEventListener('mouseenter', () => clearTimeout(hideT));
    toast.addEventListener('mouseleave', () => { hideT = setTimeout(hide, 4000); });
  }
  if (!d.ok) {
    toast.className = 'bn-toast err on';
    toast.innerHTML = `<b>Gagal menyimpan ${esc(d.name)}</b><small>Coba lagi, atau ganti folder simpan di menu Berkas.</small><div class="r"><button data-a="x" class="x">Tutup</button></div>`;
  } else {
    if (!toast.classList.contains('on')) batch = [];
    batch.push(d);
    const n = batch.length;
    toast.className = 'bn-toast on';
    toast.innerHTML = `<b>${n > 1 ? `${n} file tersimpan` : `Tersimpan: ${esc(d.name)}`}</b><small title="${esc(d.dir)}">di ${esc(d.dir)}</small>
      <div class="r">${n > 1 ? '' : '<button data-a="open" class="y">Buka file</button>'}<button data-a="reveal">Tampilkan di folder</button><button data-a="x" class="x" aria-label="Tutup">✕</button></div>`;
  }
  clearTimeout(hideT);
  hideT = setTimeout(hide, 9000);
}
function hide() { if (toast) toast.classList.remove('on'); }

ipcRenderer.on('bn:saved', (_e, d) => showSaved(d));

window.addEventListener('DOMContentLoaded', async () => {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);
  try { addSwitcher(await ipcRenderer.invoke('bn:info')); } catch {}
});
