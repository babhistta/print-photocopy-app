// Ukuran foto dan kertas (dalam mm) untuk Pas Foto, Cetak Foto, dan Polaroid.
import { L } from "../../../shared/i18n.js";

/** Pas foto: [lebar, tinggi, label] */
export const PAS = {
  "2x3": [20, 30, "2×3 cm"],
  "3x4": [30, 40, "3×4 cm"],
  "4x6": [40, 60, "4×6 cm"],
  "35x45": [35, 45, L("3,5×4,5 cm (paspor)", "3.5×4.5 cm (passport)")],
  "5x5": [51, 51, L("5×5 cm (visa AS)", "5×5 cm (US visa)")],
  custom: [30, 40, L("Ukuran lain (mm)", "Other size (mm)")],
};

/** Cetak foto: [sisi pendek, sisi panjang, label] */
export const FOTO = {
  "2R": [63, 89, L("2R (6,3×8,9 cm)", "2R (6.3×8.9 cm)")],
  "3R": [89, 127, L("3R (8,9×12,7 cm)", "3R (8.9×12.7 cm)")],
  "4R": [102, 152, L("4R (10,2×15,2 cm)", "4R (10.2×15.2 cm)")],
  "4D": [102, 136, L("4D (10,2×13,6 cm)", "4D (10.2×13.6 cm)")],
  "5R": [127, 178, L("5R (12,7×17,8 cm)", "5R (12.7×17.8 cm)")],
  "6R": [152, 203, L("6R (15,2×20,3 cm)", "6R (15.2×20.3 cm)")],
  "8R": [203, 254, L("8R (20,3×25,4 cm)", "8R (20.3×25.4 cm)")],
  SQ: [100, 100, L("Kotak (10×10 cm)", "Square (10×10 cm)")],
};

/**
 * Polaroid: ukuran kartu (w, h) dan jendela foto di dalamnya (x, y dari kiri atas, iw, ih).
 * Sisa di bawah jendela foto dipakai untuk tulisan tangan.
 */
export const POL = {
  mini: { n: "Instax Mini", d: L("5,4×8,6 cm", "5.4×8.6 cm"), w: 54, h: 86, x: 4, y: 7, iw: 46, ih: 62 },
  square: { n: "Instax Square", d: L("7,2×8,6 cm", "7.2×8.6 cm"), w: 72, h: 86, x: 5, y: 7, iw: 62, ih: 62 },
  wide: { n: "Instax Wide", d: L("10,8×8,6 cm", "10.8×8.6 cm"), w: 108, h: 86, x: 4.5, y: 7, iw: 99, ih: 62 },
  classic: {
    n: L("Polaroid klasik", "Classic Polaroid"),
    d: L("8,8×10,7 cm", "8.8×10.7 cm"),
    w: 88,
    h: 107,
    x: 4.5,
    y: 6,
    iw: 79,
    ih: 79,
  },
};

/** Kertas: [sisi pendek, sisi panjang, label] */
export const PAPERS = {
  "3R": [89, 127, L("3R (8,9 × 12,7 cm)", "3R (8.9 × 12.7 cm)")],
  "4R": [102, 152, L("4R (10,2 × 15,2 cm)", "4R (10.2 × 15.2 cm)")],
  "5R": [127, 178, L("5R (12,7 × 17,8 cm)", "5R (12.7 × 17.8 cm)")],
  "6R": [152, 203, L("6R (15,2 × 20,3 cm)", "6R (15.2 × 20.3 cm)")],
  "8R": [203, 254, L("8R (20,3 × 25,4 cm)", "8R (20.3 × 25.4 cm)")],
  A6: [105, 148, L("A6 (10,5 × 14,8 cm)", "A6 (10.5 × 14.8 cm)")],
  A5: [148, 210, L("A5 (14,8 × 21 cm)", "A5 (14.8 × 21 cm)")],
  A4: [210, 297, L("A4 (21 × 29,7 cm)", "A4 (21 × 29.7 cm)")],
  F4: [215, 330, L("F4 / Folio (21,5 × 33 cm)", "F4 / Folio (21.5 × 33 cm)")],
};

/** Warna bingkai polaroid */
export const FRAMES = [
  ["#ffffff", L("Putih", "White")],
  ["#f3ead8", L("Krem", "Cream")],
  ["#1c1c1c", L("Hitam", "Black")],
  ["#f4c6cf", L("Merah muda", "Pink")],
  ["#cfe3f2", L("Biru muda", "Light blue")],
];

/** Isi cepat pas foto: [label, [[ukuran, jumlah], ...]] */
export const PRESETS = [
  [L("3×4 isi 6", "3×4 ×6"), [["3x4", 6]]],
  [L("2×3 isi 8", "2×3 ×8"), [["2x3", 8]]],
  [
    L("3×4 (4) + 2×3 (4)", "3×4 (4) + 2×3 (4)"),
    [
      ["3x4", 4],
      ["2x3", 4],
    ],
  ],
  [L("4×6 isi 4", "4×6 ×4"), [["4x6", 4]]],
];

/** Warna latar pas foto */
export const BACKGROUNDS = [
  ["#d61f26", L("Merah", "Red")],
  ["#1b5fbf", L("Biru", "Blue")],
  ["#ffffff", L("Putih", "White")],
];

/** Pengaturan foto bawaan (posisi tengah, tanpa zoom, warna asli). */
export const PHOTO_LOOK = { zoom: 1, cx: 0.5, cy: 0.5, br: 100, ct: 100, sa: 100, gy: false };
