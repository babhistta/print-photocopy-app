// Daftar alat PDF, penjelasannya, dan pengaturan bawaan.
import { L } from "../../../shared/i18n.js";

/** 1 mm dalam satuan PDF (poin, 1/72 inci). */
export const MM = 72 / 25.4;

/** Warna penanda tiap file (titik kecil di kartu halaman). */
export const FILE_COLORS = ["#1b5fbf", "#d61f26", "#0f8a5f", "#b8860b", "#7b3fb5", "#c2185b", "#00838f", "#5d4037"];

/** Ukuran kertas untuk halaman gambar, dalam mm. */
export const PAPER = { a4: [210, 297], f4: [215, 330], letter: [215.9, 279.4], a5: [148, 210] };

/**
 * Alat di panel kiri, dikelompokkan. go = tulisan tombol utama.
 * desc = penjelasan di panel kanan.
 */
export const TOOL_GROUPS = [
  {
    title: L("Atur", "Arrange"),
    tools: [
      {
        id: "merge",
        title: L("Gabung PDF", "Merge PDF"),
        sub: L("Satukan beberapa PDF", "Combine several PDFs"),
        go: L("Gabung & simpan", "Merge & save"),
        desc: L(
          "Urutan halaman mengikuti susunan di tengah. Tarik kartu halaman untuk memindah, atau urutkan per file di atas.",
          "Pages follow the order in the middle. Drag page cards to move them, or reorder by file above.",
        ),
      },
      {
        id: "split",
        title: L("Pisah PDF", "Split PDF"),
        sub: L("Ambil halaman jadi file sendiri", "Extract pages into separate files"),
        go: L("Pisah & simpan", "Split & save"),
        desc: L(
          "Pilih cara memisah. Nomor halaman mengikuti susunan di tengah.",
          "Choose how to split. Page numbers follow the order in the middle.",
        ),
      },
      {
        id: "organize",
        title: L("Atur halaman", "Organize pages"),
        sub: L("Urutkan, putar, hapus", "Reorder, rotate, delete"),
        go: L("Simpan PDF", "Save PDF"),
        desc: L(
          "Tarik halaman untuk mengubah urutan. Pakai tombol ⟲ ⟳ untuk memutar dan ✕ untuk menghapus.",
          "Drag pages to change the order. Use ⟲ ⟳ to rotate and ✕ to delete.",
        ),
      },
      {
        id: "compress",
        title: L("Kompres PDF", "Compress PDF"),
        sub: L("Perkecil ukuran file", "Reduce file size"),
        go: L("Kompres & simpan", "Compress & save"),
        desc: L(
          "Halaman diubah jadi gambar dengan resolusi lebih kecil. Teks di hasil kompres tidak bisa disalin lagi.",
          "Pages are turned into lower-resolution images. Text in the compressed result can no longer be copied.",
        ),
      },
    ],
  },
  {
    title: L("Ubah", "Convert"),
    tools: [
      {
        id: "img",
        title: L("Gambar ke PDF", "Image to PDF"),
        sub: L("JPG/PNG jadi PDF", "JPG/PNG to PDF"),
        go: L("Buat PDF", "Create PDF"),
        desc: L(
          "Gambar ditaruh satu per halaman. Atur ukuran kertas dan margin di bawah.",
          "One image per page. Set the paper size and margin below.",
        ),
      },
      {
        id: "toimg",
        title: L("PDF ke JPG", "PDF to JPG"),
        sub: L("Tiap halaman jadi gambar", "Each page as an image"),
        go: L("Simpan JPG", "Save JPG"),
        desc: L("Setiap halaman disimpan sebagai file JPG.", "Each page is saved as a JPG file."),
      },
    ],
  },
  {
    title: L("Tambah", "Add"),
    tools: [
      {
        id: "num",
        title: L("Nomor halaman", "Page numbers"),
        sub: L("Beri nomor di tiap halaman", "Number every page"),
        go: L("Tambah nomor & simpan", "Add numbers & save"),
        desc: L("Pratinjau nomor tampil di halaman tengah.", "A preview of the numbers shows on the pages in the middle."),
      },
      {
        id: "wm",
        title: L("Tanda air", "Watermark"),
        sub: L("Teks tipis di atas halaman", "Faint text over the page"),
        go: L("Tambah tanda air & simpan", "Add watermark & save"),
        desc: L(
          'Contoh: "Hanya untuk pendaftaran BPJS". Pratinjau tampil di halaman tengah.',
          'Example: "For BPJS registration only". A preview shows on the pages in the middle.',
        ),
      },
      {
        id: "edit",
        title: L("Teks & tanda tangan", "Text & signature"),
        sub: L("Tulis, tempel tanda tangan", "Write, add a signature"),
        go: L("Simpan PDF", "Save PDF"),
        desc: L(
          "Klik tombol ✎ di halaman untuk menambah teks, tanggal, atau tanda tangan.",
          "Click the ✎ button on a page to add text, a date or a signature.",
        ),
      },
    ],
  },
];
export const TOOLS = Object.fromEntries(TOOL_GROUPS.flatMap((g) => g.tools).map((t) => [t.id, t]));

/** Pengaturan bawaan tiap alat (diingat di localStorage "bernice-pdf"). */
export const DEFAULT_SETTINGS = {
  tool: "merge",
  split: { mode: "each", ranges: "" },
  compress: { level: 1, gray: false, target: 0 },
  img: { size: "a4", orient: "auto", margin: 10 },
  toimg: { dpi: 150, sel: false },
  num: { pos: "bc", fmt: "n", start: 1, size: 11, skip: false },
  wm: { text: "", size: 54, opacity: 25, angle: 45, color: "#d61f26" },
};

/** Pengaturan tersimpan digabung dengan bawaan, supaya pilihan baru di versi berikutnya tetap terisi. */
export function withDefaults(saved) {
  const s = { ...structuredClone(DEFAULT_SETTINGS), ...(saved || {}) };
  for (const k in DEFAULT_SETTINGS) {
    if (typeof DEFAULT_SETTINGS[k] === "object") s[k] = { ...DEFAULT_SETTINGS[k], ...((saved && saved[k]) || {}) };
  }
  if (!TOOLS[s.tool]) s.tool = "merge";
  return s;
}
