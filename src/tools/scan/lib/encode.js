// Mengubah halaman jadi JPG, dengan batas ukuran file kalau dipilih (misalnya maks. 200 KB untuk formulir online).
import { canvasToBlob, makeCanvas } from "../../../shared/lib/files.js";

const toJpg = async (c, q) => ({ b: await canvasToBlob(c, "image/jpeg", q), w: c.width, h: c.height });

function scaleCanvas(c, s) {
  const o = makeCanvas(Math.max(1, Math.round(c.width * s)), Math.max(1, Math.round(c.height * s)));
  const x = o.getContext("2d");
  x.imageSmoothingQuality = "high";
  x.drawImage(c, 0, 0, o.width, o.height);
  return o;
}

/**
 * Mencari kualitas JPG (dan kalau perlu memperkecil gambar) sampai total ukuran <= limit.
 * extra = perkiraan tambahan ukuran di luar gambar (isi PDF).
 * Hasil: { list, tooBig } — tooBig = true kalau batasnya tidak bisa dicapai.
 */
async function fitUnder(canvases, limit, extra) {
  const encodeAll = (cs, q) => Promise.all(cs.map((c) => toJpg(c, q)));
  const size = (list) => list.reduce((a, o) => a + o.b.size, 0) + extra;

  let current = canvases;
  const first = await encodeAll(current, 0.88);
  if (size(first) <= limit) return { list: first, tooBig: false };

  let last = first;
  for (let round = 0; round < 6; round++) {
    const low = await encodeAll(current, 0.5);
    last = low;
    if (size(low) <= limit) {
      // cari kualitas tertinggi yang masih di bawah batas
      let a = 0.5;
      let b = 0.88;
      let best = low;
      for (let k = 0; k < 4; k++) {
        const m = (a + b) / 2;
        const t = await encodeAll(current, m);
        if (size(t) <= limit) {
          a = m;
          best = t;
        } else b = m;
      }
      return { list: best, tooBig: false };
    }
    const s = Math.max(0.3, Math.min(0.92, Math.sqrt(limit / size(low)) * 0.95));
    current = current.map((c) => scaleCanvas(c, s));
  }
  return { list: last, tooBig: true };
}

/**
 * Hasil: { list: [{ b: Blob, w, h }], tooBig }
 * perFile = true untuk JPG (batas berlaku per file), false untuk PDF (batas untuk seluruh file).
 */
export async function encodePages(canvases, limitKB, perFile) {
  const limit = limitKB * 1024;
  if (!limit) return { list: await Promise.all(canvases.map((c) => toJpg(c, 0.9))), tooBig: false };
  if (!perFile) return fitUnder(canvases, limit, 700 + 300 * canvases.length);
  const list = [];
  let tooBig = false;
  for (const c of canvases) {
    const r = await fitUnder([c], limit, 0);
    list.push(r.list[0]);
    tooBig ||= r.tooBig;
  }
  return { list, tooBig };
}
