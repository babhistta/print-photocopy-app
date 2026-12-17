// Membaca file masuk (PDF dan gambar) jadi daftar halaman, dan memutar halaman.
import { L } from "../../../shared/i18n.js";
import { canvasToBytes, loadImage, makeCanvas } from "../../../shared/lib/files.js";
import { FILE_COLORS } from "./constants.js";
import { loadPdf } from "./pdfjs.js";

let uid = 0;
export const newId = (prefix) => prefix + ++uid;

/*
 * Bentuk data:
 * file = { id, name, size, color, bytes, js (dokumen pdf.js), locked, lib (pdf-lib, diisi saat menyimpan), image, blank }
 * page = { id, kind: "pdf" | "img", fid, idx (nomor halaman di file asal, mulai 0), rot, sel, ann: [isi tambahan],
 *          w, h (ukuran halaman PDF dalam poin), img: { bytes, mime, w, h, el, v }, blank }
 * ann  = { type: "text", x, y, s (tinggi huruf / tinggi halaman), color, text }
 *      | { type: "img", x, y, w, h, png, url, el }
 */

/**
 * Membuka PDF. askPassword(namaFile, salah) dipanggil kalau PDF terkunci;
 * mengembalikan kata sandi, atau null untuk melewati file ini.
 * Hasil: { file, pages } atau null kalau dilewati.
 */
export async function readPdf(f, colorIndex, askPassword) {
  const bytes = new Uint8Array(await f.arrayBuffer());
  let js = null;
  let password;
  let wrong = false;
  for (;;) {
    try {
      js = await loadPdf(bytes.slice(), password);
      break;
    } catch (e) {
      if (e?.name !== "PasswordException") throw e;
      password = await askPassword(f.name, wrong);
      wrong = true;
      if (password == null) return null;
    }
  }
  const file = {
    id: newId("f"),
    name: f.name,
    size: bytes.length,
    bytes,
    js,
    locked: password != null,
    color: FILE_COLORS[colorIndex % FILE_COLORS.length],
    lib: undefined,
  };
  const pages = [];
  for (let i = 0; i < js.numPages; i++) {
    const vp = (await js.getPage(i + 1)).getViewport({ scale: 1 });
    pages.push({ id: newId("p"), kind: "pdf", fid: file.id, idx: i, rot: 0, sel: false, ann: [], w: vp.width, h: vp.height });
  }
  return { file, pages };
}

/** Gambar jadi satu halaman. Selain JPG/PNG (misalnya WEBP) diubah dulu jadi PNG, karena PDF hanya mengenal JPG dan PNG. */
export async function readImagePage(f, colorIndex) {
  const el = await loadImage(f);
  let bytes = new Uint8Array(await f.arrayBuffer());
  let mime = f.type;
  if (!/^image\/(jpeg|png)$/.test(mime)) {
    const c = makeCanvas(el.naturalWidth, el.naturalHeight);
    c.getContext("2d").drawImage(el, 0, 0);
    bytes = await canvasToBytes(c, "image/png");
    mime = "image/png";
  }
  const file = { id: newId("f"), name: f.name, size: f.size, image: true, color: FILE_COLORS[colorIndex % FILE_COLORS.length] };
  const page = {
    id: newId("p"),
    kind: "img",
    fid: file.id,
    rot: 0,
    sel: false,
    ann: [],
    img: { bytes, mime, w: el.naturalWidth, h: el.naturalHeight, el, v: newId("i") },
  };
  return { file, page };
}

/** Halaman kosong seukuran A4 (gambar putih 2×2 piksel yang direntangkan). */
export async function blankPage(fid) {
  const c = makeCanvas(2, 2);
  const x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.fillRect(0, 0, 2, 2);
  const bytes = await canvasToBytes(c, "image/png");
  const el = await loadImage(new Blob([bytes], { type: "image/png" }));
  return {
    id: newId("p"),
    kind: "img",
    fid,
    blank: true,
    rot: 0,
    sel: false,
    ann: [],
    img: { bytes, mime: "image/png", w: 2100, h: 2970, el, v: newId("i") },
  };
}

export const blankFile = () => ({
  id: newId("f"),
  name: L("Halaman kosong", "Blank page"),
  size: 0,
  image: true,
  blank: true,
  color: "#9aa5a3",
});

/**
 * Halaman yang sudah diputar (objek baru). d = 90 atau -90.
 * Gambar diputar langsung, supaya arah kertas otomatis tetap benar.
 */
export async function rotatePage(p, d) {
  if (p.kind === "img" && !p.blank) {
    const im = p.img.el;
    const q = ((d % 360) + 360) % 360;
    const c = makeCanvas(q % 180 ? im.naturalHeight : im.naturalWidth, q % 180 ? im.naturalWidth : im.naturalHeight);
    const x = c.getContext("2d");
    x.translate(c.width / 2, c.height / 2);
    x.rotate((q * Math.PI) / 180);
    x.drawImage(im, -im.naturalWidth / 2, -im.naturalHeight / 2);
    const mime = p.img.mime === "image/png" ? "image/png" : "image/jpeg";
    const bytes = await canvasToBytes(c, mime, 0.95);
    const el = await loadImage(new Blob([bytes], { type: mime }));
    return { ...p, ann: [], img: { bytes, mime, w: c.width, h: c.height, el, v: newId("i") } };
  }
  if (p.kind === "img") return { ...p, img: { ...p.img, w: p.img.h, h: p.img.w, v: newId("i") } };
  return { ...p, rot: (p.rot + d + 360) % 360 };
}
