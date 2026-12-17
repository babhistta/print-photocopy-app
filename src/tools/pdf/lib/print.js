// Menyiapkan halaman untuk dicetak: PDF disusun, lalu tiap halaman jadi gambar 300 dpi.
import { L } from "../../../shared/i18n.js";
import { canvasToBlob, makeCanvas } from "../../../shared/lib/files.js";
import { buildPdf, rasterize } from "./buildPdf.js";
import { MM } from "./constants.js";
import { displaySize } from "./pageSize.js";

/**
 * Mengembalikan [{ blob, w, h }] (mm) untuk usePrintPages.
 * Satu pekerjaan cetak memakai satu arah kertas: halaman yang arahnya berbeda dari kebanyakan
 * halaman berukuran sama (misalnya satu halaman A4 mendatar di antara A4 tegak) diputar.
 */
export async function preparePrint(pages, fileOf, imgOpts, busy) {
  const bytes = await buildPdf(pages, { fileOf, imgOpts });
  const keyOf = (w, h) => Math.round(Math.min(w, h)) + "x" + Math.round(Math.max(w, h));
  const vote = {};
  for (const p of pages) {
    const [w, h] = displaySize(p, imgOpts);
    const k = keyOf(w, h);
    vote[k] = (vote[k] || 0) + (w > h ? 1 : -1);
  }
  const out = [];
  await rasterize(bytes, 300, async (c, vp, k, n) => {
    busy(L(`Menyiapkan halaman ${k} dari ${n}...`, `Preparing page ${k} of ${n}...`));
    let pw = vp.width;
    let ph = vp.height;
    const land = pw > ph;
    const wantLand = vote[keyOf(pw, ph)] > 0;
    let canvas = c;
    if (pw !== ph && land !== wantLand) {
      canvas = makeCanvas(c.height, c.width);
      const x = canvas.getContext("2d");
      x.translate(canvas.width / 2, canvas.height / 2);
      x.rotate(Math.PI / 2);
      x.drawImage(c, -c.width / 2, -c.height / 2);
      [pw, ph] = [ph, pw];
    }
    out.push({ blob: await canvasToBlob(canvas, "image/jpeg", 0.92), w: pw / MM, h: ph / MM });
    if (canvas !== c) canvas.width = canvas.height = 0;
  });
  return out;
}
