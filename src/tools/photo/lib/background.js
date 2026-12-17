// Ganti warna latar pas foto (merah/biru/putih).
//
// Model MediaPipe "selfie multiclass" memisahkan orang (rambut, wajah, badan, baju) dari latar.
// Model dan file wasm-nya ada di public/vendor/mediapipe, jadi berjalan tanpa internet.
import { canvasToBlob, loadImage, makeCanvas } from "../../../shared/lib/files.js";

let segmenter = null;
function getSegmenter() {
  if (!segmenter) {
    segmenter = (async () => {
      const v = await import("@mediapipe/tasks-vision");
      const files = await v.FilesetResolver.forVisionTasks(new URL("/vendor/mediapipe/wasm", location.href).href);
      return v.ImageSegmenter.createFromOptions(files, {
        baseOptions: {
          modelAssetPath: new URL("/vendor/mediapipe/selfie_multiclass.tflite", location.href).href,
          delegate: "CPU",
        },
        runningMode: "IMAGE",
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    })().catch((e) => {
      segmenter = null;
      throw e;
    });
  }
  return segmenter;
}

/** Peluang "bukan latar" per piksel (kanvas abu-abu: putih = orang). Dihitung sekali per foto. */
async function personMask(img) {
  const sg = await getSegmenter();
  const k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
  const c = makeCanvas(Math.max(1, Math.round(img.naturalWidth * k)), Math.max(1, Math.round(img.naturalHeight * k)));
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  const r = sg.segment(c);
  const m = r.confidenceMasks[0];
  const bg = m.getAsFloat32Array();
  const w = m.width;
  const h = m.height;
  const fg = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) fg[i] = 1 - bg[i];

  // Hanya bagian orang yang terbesar yang dipakai; bercak lepas (benda di latar yang dikira orang) dibuang.
  const label = new Int32Array(w * h);
  const queue = new Int32Array(w * h);
  let best = 0;
  let bestN = 0;
  let id = 0;
  for (let s = 0; s < w * h; s++) {
    if (label[s] || fg[s] < 0.35) continue;
    id++;
    let head = 0;
    let tail = 0;
    let n = 0;
    queue[tail++] = s;
    label[s] = id;
    while (head < tail) {
      const i = queue[head++];
      n++;
      const x0 = i % w;
      const y0 = (i - x0) / w;
      for (const j of [x0 > 0 ? i - 1 : -1, x0 < w - 1 ? i + 1 : -1, y0 > 0 ? i - w : -1, y0 < h - 1 ? i + w : -1]) {
        if (j >= 0 && !label[j] && fg[j] >= 0.35) {
          label[j] = id;
          queue[tail++] = j;
        }
      }
    }
    if (n > bestN) {
      bestN = n;
      best = id;
    }
  }
  if (best) for (let i = 0; i < w * h; i++) if (label[i] && label[i] !== best) fg[i] = 0;

  const a = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const v = Math.round(fg[i] * 255);
    a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = v;
    a[i * 4 + 3] = 255;
  }
  r.confidenceMasks.forEach((x) => x.close());
  r.close?.();
  const mc = makeCanvas(w, h);
  mc.getContext("2d").putImageData(new ImageData(a, w, h), 0, 0);
  return mc;
}

/** Foto asli dengan latar diganti warna `color`. edge = Batas tepi (0-100). */
async function paint(src, mask, color, edge) {
  const K = Math.min(1, 2400 / Math.max(src.naturalWidth, src.naturalHeight));
  const W = Math.round(src.naturalWidth * K);
  const H = Math.round(src.naturalHeight * K);
  const c = makeCanvas(W, H);
  const x = c.getContext("2d", { willReadFrequently: true });
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = "high";
  x.drawImage(mask, 0, 0, W, H);
  const A = x.getImageData(0, 0, W, H).data;
  x.clearRect(0, 0, W, H);
  x.drawImage(src, 0, 0, W, H);
  const im = x.getImageData(0, 0, W, H);
  const D = im.data;
  const n = parseInt(color.slice(1), 16);
  const N = [n >> 16, (n >> 8) & 255, n & 255];
  const center = 0.3 + 0.4 * (edge / 100);
  const lo = center - 0.12;
  const hi = center + 0.12;
  // Warna latar lama (rata-rata piksel yang pasti latar), untuk membersihkan pinggiran rambut
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let cnt = 0;
  for (let i = 0; i < A.length; i += 16) {
    if (A[i] < 20) {
      sr += D[i];
      sg += D[i + 1];
      sb += D[i + 2];
      cnt++;
    }
  }
  const B = cnt ? [sr / cnt, sg / cnt, sb / cnt] : N;
  for (let i = 0; i < D.length; i += 4) {
    let a = (A[i] / 255 - lo) / (hi - lo);
    a = a <= 0 ? 0 : a >= 1 ? 1 : a * a * (3 - 2 * a);
    if (a >= 0.995) continue; // orang: tidak diubah
    if (a <= 0.005) {
      // latar: diganti penuh
      D[i] = N[0];
      D[i + 1] = N[1];
      D[i + 2] = N[2];
      continue;
    }
    // pinggiran: warna latar lama digeser ke warna baru
    const t = 1 - a;
    D[i] += t * (N[0] - B[0]);
    D[i + 1] += t * (N[1] - B[1]);
    D[i + 2] += t * (N[2] - B[2]);
  }
  x.putImageData(im, 0, 0);
  const url = URL.createObjectURL(await canvasToBlob(c, "image/jpeg", 0.95));
  return { url, img: await loadImage(url) };
}

/**
 * Perubahan foto untuk latar `color` (null = kembali ke foto asli).
 * Foto asli disimpan di p.orig, dan masker orang di p.mask supaya tidak dihitung ulang.
 */
export async function backgroundPatch(p, color, edge) {
  const orig = p.orig || { url: p.url, img: p.img };
  let patch;
  if (!color) {
    patch = { bg: null, bgT: edge, orig, url: orig.url, img: orig.img };
  } else {
    const mask = p.mask || (await personMask(orig.img));
    patch = { bg: color, bgT: edge, orig, mask, ...(await paint(orig.img, mask, color, edge)) };
  }
  // Foto berlatar sebelumnya tidak dipakai lagi
  if (p.url !== orig.url) URL.revokeObjectURL(p.url);
  return patch;
}
