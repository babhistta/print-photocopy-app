// Menyusun foto ke lembar kertas.
//
// item = satu lembar foto yang dicetak: { w, h (mm), pid (foto yang dipakai), k (nama ukuran), flex, land }
// Hasil susunan: { W, H (ukuran kertas), pages: [[{ ...item, x, y, rot }]] }
import { PAPERS } from "./constants.js";

/** n salinan dari objek o. */
export const repeat = (n, o) => Array.from({ length: Math.max(0, Math.floor(+n || 0)) }, () => ({ ...o }));

/**
 * Untuk Cetak Foto: foto boleh diputar kalau itu menghemat kertas. Dicoba semua kombinasi
 * "ukuran ini diputar / tidak" (paling banyak 6 ukuran berbeda), dan yang terhemat dipakai.
 */
function variants(list, allowRotate) {
  const natural = list.map((c) => ({ ...c, rot: false }));
  if (!allowRotate) return [natural];
  const keys = [...new Set(list.filter((c) => c.flex).map((c) => c.k))].slice(0, 6);
  const out = [natural];
  for (let m = 0; m < 1 << keys.length; m++) {
    out.push(
      list.map((c) => {
        const i = keys.indexOf(c.k);
        const wantLand = i < 0 ? c.land : !!((m >> i) & 1);
        return c.flex && c.land !== wantLand ? { ...c, w: c.h, h: c.w, rot: true } : { ...c, rot: false };
      }),
    );
  }
  return out;
}

/** Menaruh foto baris demi baris, dari yang tertinggi. null kalau ada foto yang tidak muat di kertas. */
function pack(list, W, H, margin, gap, center) {
  const m = margin;
  const g = gap;
  const items = [...list].sort((a, b) => b.h - a.h || b.w - a.w);
  const pages = [];
  let page = [];
  let x = m;
  let y = m;
  let rowH = 0;
  for (const c of items) {
    if (c.w > W - 2 * m + 0.01 || c.h > H - 2 * m + 0.01) return null;
    if (x + c.w > W - m + 0.01) {
      // baris baru
      x = m;
      y += rowH + g;
      rowH = 0;
    }
    if (y + c.h > H - m + 0.01) {
      // lembar baru
      pages.push(page);
      page = [];
      x = m;
      y = m;
      rowH = 0;
    }
    page.push({ ...c, x, y });
    x += c.w + g;
    rowH = Math.max(rowH, c.h);
  }
  if (page.length) pages.push(page);
  // Susunan di tiap lembar ditaruh di tengah kertas (kecuali center = false: tetap mulai dari kiri atas)
  if (center)
    for (const p of pages) {
      const right = Math.max(...p.map((c) => c.x + c.w));
      const bottom = Math.max(...p.map((c) => c.y + c.h));
      const dx = (W - m - right) / 2;
      const dy = (H - m - bottom) / 2;
      p.forEach((c) => {
        c.x += dx;
        c.y += dy;
      });
    }
  return pages;
}

/**
 * Susunan terbaik (paling sedikit lembar).
 * paper = { paper, or ("a" otomatis, "p" tegak, "l" mendatar), mg (margin), gp (jarak) }
 * allowRotate = foto boleh diputar; center = susunan ditaruh di tengah kertas (false: mulai dari kiri atas)
 */
export function layout(items, paper, { allowRotate = false, center = true } = {}) {
  const [a, b] = PAPERS[paper.paper] || PAPERS.A4;
  const portrait = [Math.min(a, b), Math.max(a, b)];
  const landscape = [portrait[1], portrait[0]];
  const sizes = paper.or === "p" ? [portrait] : paper.or === "l" ? [landscape] : [portrait, landscape];
  let best = null;
  for (const v of variants(items, allowRotate)) {
    for (const [W, H] of sizes) {
      const pages = pack(v, W, H, +paper.mg || 0, +paper.gp || 0, center);
      if (pages && (!best || pages.length < best.pages.length)) best = { W, H, pages };
    }
  }
  return best;
}

/** Letak garis potong di satu lembar: [x...], [y...] */
export const cutLines = (page) => [
  [...new Set(page.flatMap((c) => [+c.x.toFixed(2), +(c.x + c.w).toFixed(2)]))],
  [...new Set(page.flatMap((c) => [+c.y.toFixed(2), +(c.y + c.h).toFixed(2)]))],
];
