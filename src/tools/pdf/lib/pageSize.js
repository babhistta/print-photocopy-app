// Ukuran halaman (dalam poin PDF) sesudah diputar, dan letak gambar di halaman gambar.
import { MM, PAPER } from "./constants.js";

/**
 * Letak gambar di halamannya. W, H = ukuran halaman; x, y, w, h = kotak gambar.
 * imgOpts = pengaturan "Gambar ke PDF": ukuran kertas, arah, margin.
 */
export function imgPageRect(p, imgOpts) {
  const iw = p.img.w;
  const ih = p.img.h;
  const m = (+imgOpts.margin || 0) * MM;
  if (imgOpts.size === "fit") {
    // "Sesuai gambar": 150 dpi, halaman seukuran gambar + margin
    const w = (iw * 72) / 150;
    const h = (ih * 72) / 150;
    return { W: w + 2 * m, H: h + 2 * m, x: m, y: m, w, h };
  }
  let [a, b] = PAPER[imgOpts.size] || PAPER.a4;
  a *= MM;
  b *= MM;
  const land = imgOpts.orient === "l" || (imgOpts.orient === "auto" && iw > ih);
  const W = land ? b : a;
  const H = land ? a : b;
  const s = Math.min((W - 2 * m) / iw, (H - 2 * m) / ih);
  const w = iw * s;
  const h = ih * s;
  return { W, H, x: (W - w) / 2, y: (H - h) / 2, w, h };
}

/** [lebar, tinggi] halaman seperti tampil di layar. */
export function displaySize(p, imgOpts) {
  if (p.kind === "img") {
    const r = imgPageRect(p, imgOpts);
    return [r.W, r.H];
  }
  return p.rot % 180 ? [p.h, p.w] : [p.w, p.h];
}
