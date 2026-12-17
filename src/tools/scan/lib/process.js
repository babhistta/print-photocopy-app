// Membuat gambar hasil satu dokumen: diluruskan, diberi filter, lalu diputar.
//
// Hasilnya disimpan di d.cache supaya tidak dihitung ulang kalau tidak ada yang berubah:
//   d.cache.sd = foto asli yang sudah diperkecil (per skala)
//   d.cache.pv = gambar pratinjau (sisi terpanjang 1000 px)
//   d.cache.ex = gambar ukuran penuh untuk disimpan/dicetak
import { makeCanvas as mk } from "../../../shared/lib/files.js";
import { edges } from "./geometry.js";
import { docMM } from "./docSize.js";
import { warp } from "./warp.js";
import { applyFilter, rotCanvas } from "./filters.js";

function srcData(d, sc) {
  if (d.cache.sd[sc]) return d.cache.sd[sc];
  const w = Math.max(2, Math.round(d.W * sc)),
    h = Math.max(2, Math.round(d.H * sc)),
    c = mk(w, h),
    x = c.getContext("2d", { willReadFrequently: true });
  x.imageSmoothingQuality = "high";
  x.drawImage(d.src, 0, 0, w, h);
  const id = x.getImageData(0, 0, w, h);
  if (sc <= 0.25) d.cache.sd[sc] = id;
  return id;
}
function processDoc(d, pw, ph) {
  const [ew, eh] = edges(d.quad),
    need = Math.max(pw / Math.max(1, ew), ph / Math.max(1, eh)) * 1.3;
  let sc = 1;
  while (sc / 2 >= need && sc > 1 / 32) sc /= 2;
  const sd = srcData(d, sc),
    q = d.quad.map((p) => [(p[0] * sd.width) / d.W, (p[1] * sd.height) / d.H]);
  const img = warp(sd, q, pw, ph);
  applyFilter(img, d);
  const c = mk(pw, ph);
  c.getContext("2d").putImageData(img, 0, 0);
  return rotCanvas(c, d.rot);
}
function keyOf(d, a, b) {
  return JSON.stringify([d.quad, d.filter, d.b, d.c, d.sh, d.rot, d.type, a, b]);
}
export function preview(d) {
  const m = docMM(d),
    k = 1000 / Math.max(m.w, m.h),
    pw = Math.max(8, Math.round(m.w * k)),
    ph = Math.max(8, Math.round(m.h * k)),
    key = keyOf(d, pw, ph);
  if (d.cache.pv && d.cache.pv.key === key) return d.cache.pv.cv;
  const cv = processDoc(d, pw, ph);
  d.cache.pv = { key, cv };
  return cv;
}
export function fullRes(d, iw, ih) {
  const sw = d.rot % 180,
    pw = sw ? ih : iw,
    ph = sw ? iw : ih,
    key = keyOf(d, pw, ph);
  if (d.cache.ex && d.cache.ex.key === key) return d.cache.ex.cv;
  const cv = processDoc(d, pw, ph);
  d.cache.ex = { key, cv };
  return cv;
}
