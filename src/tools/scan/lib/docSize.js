// Ukuran cetak satu dokumen dalam mm.
import { CARD_TYPES, SIZES_MM } from "./constants.js";
import { edges } from "./geometry.js";

/**
 * w, h = ukuran sebelum diputar, W, H = sesudah diputar, card = dokumen berupa kartu.
 * Kalau jenisnya "Otomatis", ukurannya mengikuti perbandingan sisi foto dan dimuatkan ke A4.
 */
export function docMM(d) {
  const [ew, eh] = edges(d.quad);
  const land = ew >= eh;
  const t = SIZES_MM[d.type];
  let w, h;
  if (t) {
    const lo = Math.min(t[0], t[1]);
    const hi = Math.max(t[0], t[1]);
    [w, h] = land ? [hi, lo] : [lo, hi];
  } else {
    const r = ew / Math.max(1, eh);
    const box = land ? [297, 210] : [210, 297];
    const k = Math.min(box[0] / r, box[1]);
    w = r * k;
    h = k;
  }
  const turned = d.rot % 180;
  return { w, h, W: turned ? h : w, H: turned ? w : h, card: !!CARD_TYPES[d.type] };
}
