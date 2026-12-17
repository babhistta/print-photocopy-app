// Menyusun PDF hasil dari daftar halaman (pdf-lib), dan mengubah PDF jadi gambar (pdf.js).
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { canvasToBytes, makeCanvas } from "../../../shared/lib/files.js";
import { numberPos, numberText } from "./overlays.js";
import { displaySize, imgPageRect } from "./pageSize.js";
import { closePdf, loadPdf } from "./pdfjs.js";

// Huruf standar PDF hanya punya karakter Latin dasar; karakter lain diganti "?".
const UNSUPPORTED = /[^\x20-\x7E\xA0-\xFF–—‘’“”…•€™\n]/g;
const clean = (s) => String(s).replace(UNSUPPORTED, "?");
const hex = (c) => {
  const n = parseInt(c.slice(1), 16);
  return rgb((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

/**
 * PDF asli dibuka dengan pdf-lib supaya halamannya bisa disalin apa adanya (teks tetap bisa dipilih).
 * Hasilnya diingat di file.lib. null = terkunci/rusak, halamannya nanti disalin sebagai gambar.
 */
async function libOf(file) {
  if (file.lib !== undefined) return file.lib;
  if (file.locked) return (file.lib = null);
  try {
    file.lib = await PDFDocument.load(file.bytes, { updateMetadata: false });
  } catch (e) {
    console.warn("pdf-lib", e);
    file.lib = null;
  }
  return file.lib;
}

/** Halaman PDF yang tidak bisa disalin digambar ulang jadi JPG. */
async function rasterPage(p, file, dpi = 200) {
  const pg = await file.js.getPage(p.idx + 1);
  const vp = pg.getViewport({ scale: dpi / 72, rotation: (pg.rotate + p.rot) % 360 });
  const c = makeCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
  const x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.fillRect(0, 0, c.width, c.height);
  await pg.render({ canvas: c, viewport: vp }).promise;
  return canvasToBytes(c, "image/jpeg", 0.9);
}

/**
 * Menyusun PDF dari halaman-halaman. Mengembalikan isi file (Uint8Array).
 * o = {
 *   fileOf(id): file asal halaman,
 *   imgOpts: pengaturan "Gambar ke PDF",
 *   num: pengaturan nomor halaman (atau null), wm: pengaturan tanda air (atau null),
 *   progress(k, n): dipanggil sebelum tiap halaman
 * }
 */
export async function buildPdf(list, o) {
  const out = await PDFDocument.create();
  const font = await out.embedFont(StandardFonts.Helvetica);
  const bold = await out.embedFont(StandardFonts.HelveticaBold);
  const imgCache = new Map();
  out.setProducer("Bernice Cetak & Scan");
  out.setCreator("Bernice Cetak & Scan");
  const wm = o.wm && o.wm.text.trim() ? o.wm : null;

  for (const [k, p] of list.entries()) {
    o.progress?.(k, list.length);
    const hasOverlay = p.ann.length || o.num || wm;
    let page, W, H;

    if (p.kind === "pdf") {
      const file = o.fileOf(p.fid);
      const lib = await libOf(file);
      if (lib && !hasOverlay) {
        // Disalin utuh: paling cepat dan teks tetap bisa dipilih
        const [cp] = await out.copyPages(lib, [p.idx]);
        cp.setRotation(degrees((cp.getRotation().angle + p.rot) % 360));
        out.addPage(cp);
        continue;
      }
      if (lib) {
        // Ditempel ke halaman baru yang sudah tegak, supaya teks tambahan tidak ikut terputar
        const src = lib.getPage(p.idx);
        const cb = src.getCropBox();
        const R = (((src.getRotation().angle + p.rot) % 360) + 360) % 360;
        const w = cb.width;
        const h = cb.height;
        const emb = await out.embedPage(src, { left: cb.x, bottom: cb.y, right: cb.x + w, top: cb.y + h });
        [W, H] = R % 180 ? [h, w] : [w, h];
        page = out.addPage([W, H]);
        const place = { 0: [0, 0, 0], 90: [0, w, -90], 180: [w, h, 180], 270: [h, 0, 90] }[R];
        page.drawPage(emb, { x: place[0], y: place[1], width: w, height: h, rotate: degrees(place[2]) });
      } else {
        const jpg = await out.embedJpg(await rasterPage(p, file));
        [W, H] = displaySize(p, o.imgOpts);
        page = out.addPage([W, H]);
        page.drawImage(jpg, { x: 0, y: 0, width: W, height: H });
      }
    } else {
      const r = imgPageRect(p, o.imgOpts);
      W = r.W;
      H = r.H;
      page = out.addPage([W, H]);
      if (!p.blank) {
        const im = p.img.mime === "image/png" ? await out.embedPng(p.img.bytes) : await out.embedJpg(p.img.bytes);
        page.drawImage(im, { x: r.x, y: H - r.y - r.h, width: r.w, height: r.h });
      }
    }

    // Teks dan tanda tangan (posisi disimpan sebagai pecahan lebar/tinggi halaman, dari kiri atas)
    for (const a of p.ann) {
      if (a.type === "text") {
        const size = a.s * H;
        clean(a.text)
          .split("\n")
          .forEach((line, i) => {
            if (line)
              page.drawText(line, { x: a.x * W, y: H - a.y * H - size * (0.947 + i * 1.2), size, font, color: hex(a.color) });
          });
      } else if (a.type === "img") {
        let im = imgCache.get(a.png);
        if (!im) {
          im = await out.embedPng(a.png);
          imgCache.set(a.png, im);
        }
        page.drawImage(im, { x: a.x * W, y: H - (a.y + a.h) * H, width: a.w * W, height: a.h * H });
      }
    }

    if (o.num) {
      const t = clean(numberText(k, list.length, o.num));
      if (t) {
        const pos = numberPos(W, H, font.widthOfTextAtSize(t, o.num.size), o.num);
        page.drawText(t, { x: pos.x, y: pos.y, size: o.num.size, font, color: rgb(0.13, 0.13, 0.13) });
      }
    }

    if (wm) {
      // Teks diputar di sekitar titik tengah halaman
      const t = clean(wm.text);
      const size = wm.size;
      const tw = bold.widthOfTextAtSize(t, size);
      const th = bold.heightAtSize(size, { descender: false });
      const a = (wm.angle * Math.PI) / 180;
      const x = W / 2 - (Math.cos(a) * tw) / 2 + (Math.sin(a) * th) / 2;
      const y = H / 2 - (Math.sin(a) * tw) / 2 - (Math.cos(a) * th) / 2;
      page.drawText(t, { x, y, size, font: bold, color: hex(wm.color), opacity: wm.opacity / 100, rotate: degrees(wm.angle) });
    }
  }
  return out.save({ useObjectStreams: true });
}

/**
 * Tiap halaman PDF digambar ke kanvas (untuk kompres, PDF ke JPG, dan cetak).
 * each(canvas, ukuranHalamanDalamPoin, nomor, jumlah) dipanggil per halaman.
 */
export async function rasterize(bytes, dpi, each) {
  const doc = await loadPdf(bytes.slice());
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const pg = await doc.getPage(i);
      const vp = pg.getViewport({ scale: dpi / 72 });
      const c = makeCanvas(Math.max(1, Math.round(vp.width)), Math.max(1, Math.round(vp.height)));
      const x = c.getContext("2d");
      x.fillStyle = "#fff";
      x.fillRect(0, 0, c.width, c.height);
      await pg.render({ canvas: c, viewport: vp }).promise;
      await each(c, pg.getViewport({ scale: 1 }), i, doc.numPages);
      c.width = c.height = 0; // membebaskan memori
    }
  } finally {
    closePdf(doc);
  }
}

/** Kanvas jadi hitam putih. */
export function toGray(c) {
  const x = c.getContext("2d");
  const d = x.getImageData(0, 0, c.width, c.height);
  const a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    const v = a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114;
    a[i] = a[i + 1] = a[i + 2] = v;
  }
  x.putImageData(d, 0, 0);
}

export { PDFDocument };
