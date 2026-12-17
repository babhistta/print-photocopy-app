// Membuat satu "dokumen" dari foto yang dimasukkan.
import { makeCanvas } from "../../../shared/lib/files.js";
import { CARD_TYPES } from "./constants.js";
import { detect } from "./detect.js";

let uid = 0;

/**
 * Isi satu dokumen:
 *   src, W, H  = foto asli (diperkecil kalau lebih dari 4000 px)
 *   quad       = empat sudut dokumen di foto: kiri-atas, kanan-atas, kanan-bawah, kiri-bawah
 *   type       = jenis dokumen (lihat DOC_TYPES)
 *   filter     = tampilan hasil; filterSet = true kalau dipilih sendiri (tidak ikut berubah saat jenis diganti)
 *   rot        = putaran 0/90/180/270
 *   b, c, sh   = kecerahan, kontras, pertajam tulisan
 *   cache      = gambar yang sudah dihitung (lihat lib/process.js)
 */
export function makeDoc(img, name) {
  const s = Math.min(1, 4000 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = makeCanvas(Math.round(img.naturalWidth * s), Math.round(img.naturalHeight * s));
  const x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  x.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(img.src);

  const id = ++uid;
  const found = detect(c);
  return {
    id,
    name: name.replace(/\.[^.]+$/, "") || "Dokumen " + id,
    src: c,
    W: c.width,
    H: c.height,
    quad: found.quad,
    type: found.type,
    filter: defaultFilter(found.type),
    filterSet: false,
    rot: 0,
    b: 0,
    c: 0,
    sh: true,
    cache: { sd: {} },
  };
}

/** Kartu memakai tampilan "Cerah", dokumen kertas memakai "Scan warna". */
export const defaultFilter = (type) => (CARD_TYPES[type] ? "cerah" : "scan");
