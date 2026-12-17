// Filter tampilan hasil scan.
//   scan  : latar kertas dibuat putih rata (bayangan dan warna kekuningan hilang)
//   cerah : warna asli dibuat lebih terang dan jernih (untuk KTP dan kartu berwarna)
//   gray  : seperti scan, lalu jadi abu-abu
//   bw    : seperti scan, lalu jadi hitam putih tegas
//   asli  : hanya diluruskan
// Kecerahan/kontras (d.b, d.c) dan "Pertajam tulisan" (d.sh) diterapkan sesudahnya.
import { makeCanvas as mk } from "../../../shared/lib/files.js";

function smallBlur(a, w, h, r) {
  const t = new Float32Array(a.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0,
        n = 0;
      for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) {
        s += a[y * w + k];
        n++;
      }
      t[y * w + x] = s / n;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0,
        n = 0;
      for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) {
        s += t[k * w + x];
        n++;
      }
      a[y * w + x] = s / n;
    }
}
function smallMax(a, w, h, r) {
  const t = new Float32Array(a.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) if (a[y * w + k] > m) m = a[y * w + k];
      t[y * w + x] = m;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) if (t[k * w + x] > m) m = t[k * w + x];
      a[y * w + x] = m;
    }
}
const NLUT = (() => {
  const l = new Uint8Array(256);
  for (let i = 0; i < 256; i++) l[i] = Math.round(255 * Math.pow(Math.min(1, i / 255 / 0.9), 1.3));
  return l;
})();
function normalize(img) {
  const W = img.width,
    H = img.height,
    p = img.data,
    cell = Math.max(2, Math.round(Math.max(W, H) / 150)),
    sw = Math.ceil(W / cell),
    sh = Math.ceil(H / cell),
    N = sw * sh;
  const bg = [new Float32Array(N), new Float32Array(N), new Float32Array(N)],
    cnt = new Float32Array(N);
  for (let y = 0; y < H; y++) {
    const ro = ((y / cell) | 0) * sw;
    for (let x = 0; x < W; x++) {
      const j = ro + ((x / cell) | 0),
        i = (y * W + x) * 4;
      bg[0][j] += p[i];
      bg[1][j] += p[i + 1];
      bg[2][j] += p[i + 2];
      cnt[j]++;
    }
  }
  for (const a of bg) {
    for (let j = 0; j < N; j++) a[j] /= cnt[j];
    smallMax(a, sw, sh, 3);
    smallBlur(a, sw, sh, 3);
    smallBlur(a, sw, sh, 2);
  }
  const X0 = new Int32Array(W),
    FX = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    let u = (x + 0.5) / cell - 0.5;
    if (u < 0) u = 0;
    if (u > sw - 1.001) u = Math.max(0, sw - 1.001);
    X0[x] = u | 0;
    FX[x] = u - (u | 0);
  }
  for (let y = 0; y < H; y++) {
    let v = (y + 0.5) / cell - 0.5;
    if (v < 0) v = 0;
    if (v > sh - 1.001) v = Math.max(0, sh - 1.001);
    const y0 = v | 0,
      fy = v - y0,
      y1 = Math.min(sh - 1, y0 + 1);
    for (let x = 0; x < W; x++) {
      const x0 = X0[x],
        x1 = Math.min(sw - 1, x0 + 1),
        fx = FX[x],
        i = (y * W + x) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const a = bg[ch],
          v0 = a[y0 * sw + x0] * (1 - fx) + a[y0 * sw + x1] * fx,
          v1 = a[y1 * sw + x0] * (1 - fx) + a[y1 * sw + x1] * fx,
          b = Math.max(24, v0 * (1 - fy) + v1 * fy);
        let r = ((p[i + ch] * 255) / b) | 0;
        if (r > 255) r = 255;
        p[i + ch] = NLUT[r];
      }
    }
  }
}
function flatten(img, pw) {
  const W = img.width,
    H = img.height,
    p = img.data,
    cell = Math.max(4, Math.round(Math.max(W, H) / 32)),
    sw = Math.ceil(W / cell),
    sh = Math.ceil(H / cell),
    N = sw * sh,
    bg = new Float32Array(N),
    cnt = new Float32Array(N);
  for (let y = 0; y < H; y++) {
    const ro = ((y / cell) | 0) * sw;
    for (let x = 0; x < W; x++) {
      const j = ro + ((x / cell) | 0),
        i = (y * W + x) * 4;
      bg[j] += 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2];
      cnt[j]++;
    }
  }
  for (let j = 0; j < N; j++) bg[j] /= cnt[j];
  smallMax(bg, sw, sh, 2);
  smallBlur(bg, sw, sh, 2);
  smallBlur(bg, sw, sh, 2);
  const so = Array.from(bg).sort((a, b) => a - b),
    tg = so[Math.floor(so.length * 0.9)];
  for (let y = 0; y < H; y++) {
    let v = (y + 0.5) / cell - 0.5;
    v = Math.max(0, Math.min(Math.max(0, sh - 1.001), v));
    const y0 = v | 0,
      fy = v - y0,
      y1 = Math.min(sh - 1, y0 + 1);
    for (let x = 0; x < W; x++) {
      let u = (x + 0.5) / cell - 0.5;
      u = Math.max(0, Math.min(Math.max(0, sw - 1.001), u));
      const x0 = u | 0,
        fx = u - x0,
        x1 = Math.min(sw - 1, x0 + 1);
      const b =
          (bg[y0 * sw + x0] * (1 - fx) + bg[y0 * sw + x1] * fx) * (1 - fy) +
          (bg[y1 * sw + x0] * (1 - fx) + bg[y1 * sw + x1] * fx) * fy,
        k = Math.min(2.2, Math.pow(tg / Math.max(20, b), pw)),
        i = (y * W + x) * 4;
      p[i] *= k;
      p[i + 1] *= k;
      p[i + 2] *= k;
    }
  }
}
function stretch(img) {
  const p = img.data,
    n = p.length / 4,
    LO = [],
    HI = [];
  for (let ch = 0; ch < 3; ch++) {
    const hs = new Uint32Array(256);
    for (let i = ch; i < p.length; i += 4) hs[p[i]]++;
    let lo = 0,
      hi = 255,
      a = 0;
    while (lo < 255 && (a += hs[lo]) < n * 0.005) lo++;
    a = 0;
    while (hi > 0 && (a += hs[hi]) < n * 0.005) hi--;
    LO.push(lo);
    HI.push(hi);
  }
  const lm = Math.min(...LO),
    hm = Math.max(...HI);
  for (let ch = 0; ch < 3; ch++) {
    let lo = (LO[ch] + lm) / 2,
      hi = (HI[ch] + hm) / 2;
    if (hi - lo < 40) {
      const m = (hi + lo) / 2;
      lo = Math.max(0, m - 20);
      hi = Math.min(255, m + 20);
    }
    const l = new Uint8Array(256);
    for (let i = 0; i < 256; i++) l[i] = Math.max(0, Math.min(255, Math.round(((i - lo) * 255) / (hi - lo))));
    for (let i = ch; i < p.length; i += 4) p[i] = l[p[i]];
  }
}
function sharpen(img, amt) {
  const W = img.width,
    H = img.height,
    p = img.data,
    t = new Uint8ClampedArray(p.length),
    u = new Uint8ClampedArray(p.length),
    row = W * 4;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4,
        l = x > 0 ? i - 4 : i,
        r = x < W - 1 ? i + 4 : i;
      for (let c = 0; c < 3; c++) t[i + c] = (p[l + c] + p[i + c] + p[r + c]) / 3;
    }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4,
        a = y > 0 ? i - row : i,
        b = y < H - 1 ? i + row : i;
      for (let c = 0; c < 3; c++) u[i + c] = (t[a + c] + t[i + c] + t[b + c]) / 3;
    }
  for (let i = 0; i < p.length; i += 4) for (let c = 0; c < 3; c++) p[i + c] = p[i + c] + amt * (p[i + c] - u[i + c]);
}
export function applyFilter(img, d) {
  const f = d.filter,
    p = img.data;
  if (f === "scan" || f === "gray" || f === "bw") normalize(img);
  if (f === "cerah") {
    flatten(img, 0.9);
    stretch(img);
  }
  if (d.sh && f !== "bw") sharpen(img, f === "asli" ? 0.4 : 0.7);
  if (f === "gray" || f === "bw")
    for (let i = 0; i < p.length; i += 4) {
      const v = (77 * p[i] + 150 * p[i + 1] + 29 * p[i + 2]) >> 8;
      p[i] = p[i + 1] = p[i + 2] = v;
    }
  const l = new Uint8Array(256);
  let id = true;
  if (f === "bw") {
    const t = 190 - d.b * 1.4,
      wd = 26 / (d.c >= 0 ? 1 + d.c / 20 : 1 + d.c / 60);
    for (let i = 0; i < 256; i++) l[i] = Math.max(0, Math.min(255, Math.round(((i - t) / wd) * 255 + 128)));
    id = false;
  } else if (d.b || d.c) {
    const k = d.c >= 0 ? 1 + d.c / 50 : 1 + d.c / 100;
    for (let i = 0; i < 256; i++) l[i] = Math.max(0, Math.min(255, Math.round((i - 128) * k + 128 + d.b * 1.6)));
    id = false;
  }
  if (!id)
    for (let i = 0; i < p.length; i += 4) {
      p[i] = l[p[i]];
      p[i + 1] = l[p[i + 1]];
      p[i + 2] = l[p[i + 2]];
    }
}
export function rotCanvas(cv, r) {
  if (!r) return cv;
  const sw = r % 180,
    c = mk(sw ? cv.height : cv.width, sw ? cv.width : cv.height),
    x = c.getContext("2d");
  x.translate(c.width / 2, c.height / 2);
  x.rotate((r * Math.PI) / 180);
  x.drawImage(cv, -cv.width / 2, -cv.height / 2);
  return c;
}
