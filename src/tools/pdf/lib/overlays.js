// Isi tambahan di atas halaman: teks/tanda tangan, nomor halaman, dan tanda air.
// Dipakai untuk pratinjau di kanvas. Untuk PDF hasil, lihat lib/buildPdf.js (perhitungannya sama).
import { EN } from "../../../shared/i18n.js";

/** Teks nomor untuk halaman ke-i (mulai 0) dari total halaman. Kosong kalau halaman sampul tanpa nomor. */
export function numberText(i, total, num) {
  if (num.skip && i === 0) return "";
  const start = +num.start || 1;
  const n = i + start - (num.skip ? 1 : 0);
  const N = total + start - 1 - (num.skip ? 1 : 0);
  const page = EN ? "Page" : "Halaman";
  const of = EN ? "of" : "dari";
  return { n: `${n}`, h: `${page} ${n}`, nN: `${n} / ${N}`, hN: `${page} ${n} ${of} ${N}` }[num.fmt] || `${n}`;
}

/** Letak nomor (x dari kiri, y dari bawah, dalam poin). tw = lebar teks. */
export function numberPos(W, H, tw, num) {
  const m = 28;
  const p = num.pos; // misalnya "bc" = bawah tengah, "tr" = atas kanan
  const x = p[1] === "l" ? m : p[1] === "r" ? W - m - tw : (W - tw) / 2;
  const y = p[0] === "t" ? H - m - num.size * 0.75 : m;
  return { x, y };
}

/**
 * Menggambar isi tambahan ke kanvas. k = skala (piksel per poin), W, H = ukuran halaman dalam poin.
 * o = { index, total, num (atau null), wm (atau null) }
 */
export function drawOverlays(x, p, k, W, H, o) {
  for (const a of p.ann) {
    if (a.type === "text") {
      x.fillStyle = a.color;
      const fs = a.s * H * k;
      x.font = `${fs}px Arial,Helvetica,sans-serif`;
      x.textBaseline = "alphabetic";
      a.text.split("\n").forEach((line, i) => x.fillText(line, a.x * W * k, a.y * H * k + fs * (0.947 + i * 1.2)));
    } else if (a.type === "img" && a.el) {
      x.drawImage(a.el, a.x * W * k, a.y * H * k, a.w * W * k, a.h * H * k);
    }
  }
  if (o.num) {
    const t = numberText(o.index, o.total, o.num);
    if (t) {
      x.font = `${o.num.size * k}px Arial,Helvetica,sans-serif`;
      x.fillStyle = "#222";
      const tw = x.measureText(t).width;
      const pos = numberPos(W, H, tw / k, o.num);
      x.fillText(t, pos.x * k, (H - pos.y) * k);
    }
  }
  if (o.wm && o.wm.text.trim()) {
    x.save();
    x.globalAlpha = o.wm.opacity / 100;
    x.fillStyle = o.wm.color;
    x.font = `bold ${o.wm.size * k}px Arial,Helvetica,sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.translate((W * k) / 2, (H * k) / 2);
    x.rotate((-o.wm.angle * Math.PI) / 180);
    x.fillText(o.wm.text, 0, 0);
    x.restore();
  }
}
