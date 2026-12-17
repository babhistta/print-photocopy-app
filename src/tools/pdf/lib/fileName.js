// Nama file hasil: nama file pertama + akhiran sesuai alat, misalnya "surat-gabung.pdf".
import { EN } from "../../../shared/i18n.js";
import { safeName } from "../../../shared/lib/files.js";

export const DEFAULT_NAME = EN ? "result" : "hasil";
/** Kata "halaman" di nama file: "hasil-hal-3.jpg" */
export const PAGE_WORD = EN ? "page" : "hal";

const SUFFIX = EN
  ? { merge: "-merged", organize: "-organized", compress: "-compressed", num: "-numbered", wm: "-watermark", edit: "-edited" }
  : { merge: "-gabung", organize: "-diatur", compress: "-kompres", num: "-bernomor", wm: "-tandaair", edit: "-diedit" };

/** Nama tanpa .pdf / .jpg dan sebagainya. */
export const baseName = (n) => String(n || DEFAULT_NAME).replace(/\.(pdf|jpe?g|png|webp|bmp|gif)$/i, "");

/** Nama yang ditawarkan di kotak "Nama file hasil" kalau belum diisi. */
export const suggestedName = (files, tool) => (files[0] ? baseName(files[0].name) : DEFAULT_NAME) + (SUFFIX[tool] || "");

/** Nama akhir: isian pengguna, atau saran kalau kosong. */
export const finalName = (typed, suggested) =>
  safeName((typed.trim() || suggested || DEFAULT_NAME).replace(/\.(pdf|jpe?g)$/i, "")) || DEFAULT_NAME;
