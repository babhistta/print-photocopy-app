// Menyusun dokumen ke halaman kertas (langkah 2) dan menggambar halaman.
import { makeCanvas } from "../../../shared/lib/files.js";
import { L, num } from "../../../shared/i18n.js";
import { SIZES_MM } from "./constants.js";
import { docMM } from "./docSize.js";
import { fullRes, preview } from "./process.js";

/**
 * Hasil: daftar halaman { w, h, items: [{ d, x, y, w, h }] } dalam mm.
 * - "Sesuai dokumen": satu dokumen per halaman, ukuran halaman = ukuran dokumen.
 * - Kartu (KTP, paspor) yang berurutan disusun bersama dalam satu lembar, ukuran asli.
 * - Dokumen lain: satu per lembar, diperkecil kalau lebih besar dari kertas.
 */
export function layoutPages(docs, paper) {
  const pages = [];
  let cards = [];

  const flushCards = () => {
    if (!cards.length) return;
    const [pw, ph] = SIZES_MM[paper];
    const gap = 10;
    const marginX = 10;
    const top = 20;
    const bottom = 15;
    const cw = Math.max(...cards.map((r) => r.w));
    const ch = Math.max(...cards.map((r) => r.h));
    const perCol = Math.max(1, Math.floor((ph - top - bottom + gap) / (ch + gap)));
    const cols = Math.max(1, Math.floor((pw - 2 * marginX + gap) / (cw + gap)));
    const perPage = perCol * cols;
    for (let i = 0; i < cards.length; i += perPage) {
      const group = cards.slice(i, i + perPage);
      const page = { w: pw, h: ph, items: [] };
      if (group.length <= perCol) {
        // satu kolom di tengah, seperti fotokopi KTP depan-belakang
        let y = top;
        for (const it of group) {
          page.items.push({ ...it, x: (pw - it.w) / 2, y });
          y += it.h + gap;
        }
      } else {
        const totalW = cols * cw + (cols - 1) * gap;
        const x0 = (pw - totalW) / 2;
        group.forEach((it, k) => {
          const c = k % cols;
          const r = (k / cols) | 0;
          page.items.push({ ...it, x: x0 + c * (cw + gap) + (cw - it.w) / 2, y: top + r * (ch + gap) });
        });
      }
      pages.push(page);
    }
    cards = [];
  };

  for (const d of docs) {
    const m = docMM(d);
    if (paper === "fit") {
      pages.push({ w: m.W, h: m.H, items: [{ d, x: 0, y: 0, w: m.W, h: m.H }] });
      continue;
    }
    if (m.card) {
      cards.push({ d, w: m.W, h: m.H });
      continue;
    }
    flushCards();
    const P = SIZES_MM[paper];
    let [pw, ph] = P;
    if (m.W > m.H) [pw, ph] = [P[1], P[0]];
    let s = Math.min(1, pw / m.W, ph / m.H);
    if (d.type === "auto") s = Math.min(pw / m.W, ph / m.H);
    const w = m.W * s;
    const h = m.H * s;
    const centered = s < 1 || d.type === "auto";
    pages.push({ w: pw, h: ph, items: [{ d, w, h, x: (pw - w) / 2, y: centered ? (ph - h) / 2 : Math.min(10, ph - h) }] });
  }
  flushCards();
  return pages;
}

/** Tanda air: teks tipis miring berulang di atas dokumen. */
function drawWatermark(x, X, Y, W, H, dpi, card, text) {
  const t = text.trim();
  if (!t) return;
  const fs = ((card ? 3.2 : 7) * dpi) / 25.4;
  x.save();
  x.beginPath();
  x.rect(X, Y, W, H);
  x.clip();
  x.translate(X + W / 2, Y + H / 2);
  x.rotate((-25 * Math.PI) / 180);
  x.font = "600 " + fs + 'px "Segoe UI",Arial,sans-serif';
  x.fillStyle = "rgba(70,70,80,.30)";
  x.textAlign = "center";
  x.textBaseline = "middle";
  const tw = x.measureText(t).width + fs * 3;
  const R = Math.hypot(W, H) / 2 + tw;
  let row = 0;
  for (let y = -R; y <= R; y += fs * 3.4, row++) {
    for (let xx = -R + ((row % 2) * tw) / 2; xx <= R; xx += tw) x.fillText(t, xx, y);
  }
  x.restore();
}

/** Menggambar satu halaman ke kanvas. full = pakai gambar ukuran penuh (untuk disimpan/dicetak). */
export function renderPage(page, dpi, full, watermark) {
  const k = dpi / 25.4;
  const c = makeCanvas(Math.max(1, Math.round(page.w * k)), Math.max(1, Math.round(page.h * k)));
  const x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.fillRect(0, 0, c.width, c.height);
  x.imageSmoothingQuality = "high";
  for (const it of page.items) {
    const X = Math.round(it.x * k);
    const Y = Math.round(it.y * k);
    const W = Math.max(1, Math.round(it.w * k));
    const H = Math.max(1, Math.round(it.h * k));
    const img = full ? fullRes(it.d, W, H) : preview(it.d);
    x.drawImage(img, X, Y, W, H);
    drawWatermark(x, X, Y, W, H, dpi, docMM(it.d).card, watermark);
  }
  return c;
}

/** Nama ukuran halaman untuk keterangan, misalnya "A4" atau "A4 mendatar". */
export function paperName(page) {
  for (const [k, v] of Object.entries(SIZES_MM)) {
    const same =
      (Math.abs(v[0] - page.w) < 0.6 && Math.abs(v[1] - page.h) < 0.6) ||
      (Math.abs(v[1] - page.w) < 0.6 && Math.abs(v[0] - page.h) < 0.6);
    if (!same) continue;
    const name =
      k === "ktp" ? L("Kartu", "Card") : k === "paspor" ? L("Paspor", "Passport") : k === "letter" ? "Letter" : k.toUpperCase();
    const land = page.w > page.h && k !== "ktp" && k !== "paspor";
    return name + (land ? L(" mendatar", " landscape") : "");
  }
  return `${num(page.w)} × ${num(page.h)} mm`;
}
