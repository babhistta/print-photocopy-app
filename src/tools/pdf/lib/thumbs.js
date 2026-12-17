// Gambar mini halaman. Digambar paling banyak 2 sekaligus supaya aplikasi tetap lancar,
// dan diingat supaya tidak digambar ulang setiap kali layar berubah.
import { makeCanvas } from "../../../shared/lib/files.js";
import { displaySize, imgPageRect } from "./pageSize.js";

const cache = new Map(); // kunci -> Promise<canvas>
const queue = [];
let running = 0;

/** Kunci gambar mini: berubah kalau halaman diputar atau (untuk gambar) pengaturan kertas berubah. */
export function thumbKey(p, imgOpts) {
  if (p.kind === "pdf") return `${p.fid}:${p.idx}:${p.rot}`;
  return `${p.fid}:${p.img.v}:${imgOpts.size}:${imgOpts.orient}:${imgOpts.margin}`;
}

async function render(p, file, imgOpts) {
  const [W, H] = displaySize(p, imgOpts);
  const k = Math.min(300 / Math.max(W, H), 2.5);
  if (p.kind === "pdf") {
    const pg = await file.js.getPage(p.idx + 1);
    const vp = pg.getViewport({ scale: k, rotation: (pg.rotate + p.rot) % 360 });
    const c = makeCanvas(Math.ceil(vp.width), Math.ceil(vp.height));
    await pg.render({ canvas: c, viewport: vp }).promise;
    return c;
  }
  const r = imgPageRect(p, imgOpts);
  const c = makeCanvas(Math.ceil(r.W * k), Math.ceil(r.H * k));
  const x = c.getContext("2d");
  x.fillStyle = "#fff";
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(p.img.el, r.x * k, r.y * k, r.w * k, r.h * k);
  return c;
}

function pump() {
  while (running < 2 && queue.length) {
    const job = queue.shift();
    running++;
    render(job.p, job.file, job.imgOpts)
      .then(job.ok, job.fail)
      .finally(() => {
        running--;
        pump();
      });
  }
}

/** Gambar mini halaman (kanvas), tanpa nomor/tanda air/teks tambahan. */
export function getThumb(p, file, imgOpts) {
  const key = thumbKey(p, imgOpts);
  let pr = cache.get(key);
  if (!pr) {
    pr = new Promise((ok, fail) => queue.push({ p, file, imgOpts, ok, fail }));
    pr.catch((e) => {
      console.error(e);
      cache.delete(key);
    });
    cache.set(key, pr);
    pump();
  }
  return pr;
}

/** Melupakan gambar mini file yang sudah dibuang. */
export function forgetThumbs(fid) {
  for (const key of cache.keys()) if (key.startsWith(fid + ":")) cache.delete(key);
}
