// Bahasa aplikasi (Indonesia atau Inggris) dan tombol pintas untuk Windows/Mac.
//
// Cara menulis teks di komponen: L("teks Indonesia", "English text").
// Teks yang berisi angka cukup memakai template string, misalnya L(`Halaman ${n}`, `Page ${n}`).

// window.bn disediakan preload.js. Di luar aplikasi (misalnya dibuka di browser) bahasanya Indonesia.
export const lang = (() => {
  try {
    return window.bn && window.bn.lang === "en" ? "en" : "id";
  } catch {
    return "id";
  }
})();
export const EN = lang === "en";

/** Pilih teks sesuai bahasa aplikasi. */
export const L = (id, en) => (EN ? en : id);

/** Format tanggal dan angka mengikuti bahasa. */
export const locale = EN ? "en-GB" : "id-ID";

/** Angka desimal: "3,5" dalam bahasa Indonesia, "3.5" dalam bahasa Inggris. */
export const num = (v, digits = 1) => {
  const s = String(Math.round(v * 10 ** digits) / 10 ** digits);
  return EN ? s : s.replace(".", ",");
};

/** Ukuran file yang mudah dibaca: "250 KB" atau "1,4 MB". */
export const fileSize = (bytes) =>
  bytes < 1024 * 1024 ? Math.max(1, Math.round(bytes / 1024)) + " KB" : num(bytes / 1048576) + " MB";

/** Jamak sederhana untuk bahasa Inggris: plural(2, "page", "pages"). */
export const plural = (n, one, many) => (+n === 1 ? one : many);

// Di Mac tombol pintas memakai Command: "Ctrl+V" ditulis "⌘V". Ctrl+Tab tetap Ctrl di keduanya.
export const isMac = /Mac/.test(navigator.platform);
export const keyLabel = (s) => (isMac ? s.replace(/Ctrl\+Shift\+(?!Tab)/g, "⇧⌘").replace(/Ctrl\+(?!Tab)/g, "⌘") : s);

document.documentElement.lang = lang;
