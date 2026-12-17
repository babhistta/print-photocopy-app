// Kartu layanan di Beranda. main: layanan utama (ikon kuning).
import { L } from "../shared/i18n.js";

export const SERVICES = [
  {
    id: "pas",
    main: true,
    title: L("Pas Foto", "ID Photo"),
    text: L("Template pas foto siap cetak di kertas 4R, A4, atau F4.", "Print-ready ID photo templates on 4R, A4 or F4 paper."),
    features: [
      L("2×3, 3×4, 4×6", "2×3, 3×4, 4×6"),
      L("Ganti warna latar merah/biru", "Red/blue background"),
      L("Banyak ukuran dalam satu lembar", "Several sizes on one sheet"),
    ],
  },
  {
    id: "pol",
    main: true,
    title: "Polaroid",
    text: L("Template polaroid dengan bingkai dan tulisan tangan.", "Polaroid templates with a frame and handwritten caption."),
    features: [
      "Instax Mini, Square, Wide",
      L("Warna bingkai", "Frame color"),
      L("Tulisan di bawah foto", "Caption under the photo"),
    ],
  },
  {
    id: "scan",
    main: true,
    title: L("Scan Dokumen", "Scan Document"),
    text: L(
      "Foto dokumen atau KTP dari HP jadi hasil scan yang rapi.",
      "Turn phone photos of documents or ID cards into clean scans.",
    ),
    features: [
      L("Luruskan otomatis", "Auto-straighten"),
      L("KTP ukuran asli", "ID card at actual size"),
      L("Batas ukuran file", "File size limit"),
    ],
  },
  {
    id: "pdf",
    main: true,
    title: "Edit PDF",
    text: L("Alat PDF lengkap: gabung, pisah, kompres, dan lainnya.", "Complete PDF tools: merge, split, compress and more."),
    features: [
      L("Gabung & pisah", "Merge & split"),
      L("Kompres", "Compress"),
      L("Gambar ↔ PDF", "Image ↔ PDF"),
      L("Nomor halaman", "Page numbers"),
      L("Tanda air", "Watermark"),
      L("Teks & tanda tangan", "Text & signature"),
    ],
  },
  {
    id: "foto",
    title: L("Cetak Foto", "Photo Print"),
    text: L("Cetak foto ukuran 2R sampai 8R, disusun hemat kertas.", "Print photos from 2R to 8R, arranged to save paper."),
    features: [L("2R–8R, kotak", "2R–8R, square"), L("Penuh atau utuh", "Fill or fit")],
  },
];
