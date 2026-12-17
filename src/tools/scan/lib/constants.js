// Pilihan dan ukuran yang dipakai Scan Dokumen.
import { L } from "../../../shared/i18n.js";

/** Ukuran kertas dan dokumen dalam mm [lebar, tinggi]. */
export const SIZES_MM = {
  a4: [210, 297],
  f4: [215, 330],
  letter: [215.9, 279.4],
  a5: [148, 210],
  ktp: [85.6, 53.98],
  paspor: [125, 88],
};

/** Jenis dokumen yang berupa kartu: dicetak ukuran asli dan disusun beberapa dalam satu lembar. */
export const CARD_TYPES = { ktp: true, paspor: true };

/** Jenis dokumen. "auto" = ukuran ditebak dari foto. */
export const DOC_TYPES = [
  ["auto", L("Otomatis", "Auto")],
  ["ktp", L("KTP / Kartu", "ID / Card")],
  ["a4", "A4"],
  ["f4", "F4"],
  ["letter", "Letter"],
  ["a5", "A5"],
  ["paspor", L("Paspor", "Passport")],
];

/** Tampilan hasil (lihat lib/filters.js) dan penjelasannya. */
export const FILTERS = [
  ["scan", L("Scan warna", "Color scan")],
  ["cerah", L("Cerah", "Bright")],
  ["gray", L("Abu-abu", "Grayscale")],
  ["bw", L("Hitam putih", "Black & white")],
  ["asli", L("Asli", "Original")],
];
export const FILTER_NOTES = {
  scan: L(
    "Kertas jadi putih bersih, bayangan dan warna kekuningan hilang. Cocok untuk surat, ijazah, KK, akta.",
    "Paper becomes clean white; shadows and yellowish tints are removed. Good for letters, diplomas, family cards and certificates.",
  ),
  cerah: L(
    "Warna asli dibuat lebih terang dan jernih. Cocok untuk KTP dan kartu berwarna.",
    "Original colors made brighter and clearer. Good for ID cards and colored cards.",
  ),
  gray: L("Seperti fotokopi abu-abu, latar putih bersih.", "Like a grayscale photocopy, with a clean white background."),
  bw: L(
    "Hitam putih tegas seperti fotokopi. Paling kecil ukuran filenya.",
    "Crisp black and white like a photocopy. Smallest file size.",
  ),
  asli: L("Hanya diluruskan, warna tidak diubah.", "Only straightened; colors are unchanged."),
};

/** Pengaturan halaman (langkah 2). */
export const PAPERS = [
  ["a4", "A4"],
  ["f4", "F4"],
  ["letter", "Letter"],
  ["fit", L("Sesuai dokumen", "Fit to document")],
];
export const DPIS = [
  [150, "150"],
  [200, "200"],
  [300, "300"],
];
export const LIMITS = [
  [0, L("Tanpa batas", "No limit")],
  [100, "100 KB"],
  [200, "200 KB"],
  [300, "300 KB"],
  [500, "500 KB"],
  [1024, "1 MB"],
  [2048, "2 MB"],
];

/** Pengaturan halaman awal. */
export const DEFAULT_SETTINGS = { paper: "a4", dpi: 200, limit: 0, wm: "", fname: "scan" };
