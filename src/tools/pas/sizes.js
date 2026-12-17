// Ukuran baris pesanan pas foto.
import { PAS } from "../photo/lib/constants.js";

/** Baris pesanan baru: 4 lembar 3×4 untuk foto `pid`. */
export const newRow = (pid, s = "3x4", q = 4) => ({ pid, s, q, w: PAS[s][0], h: PAS[s][1] });

/** [lebar, tinggi] dalam mm. */
export const rowSize = (r) => (r.s === "custom" ? [+r.w || 30, +r.h || 40] : PAS[r.s].slice(0, 2));

/** Nama ukuran, misalnya "3×4 cm" atau "25×35 mm". */
export const rowLabel = (r) => (r.s === "custom" ? `${+r.w || 30}×${+r.h || 40} mm` : PAS[r.s][2].replace(/ \(.*/, ""));
