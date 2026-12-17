// Mencari sudut dokumen di foto secara otomatis.
//
// Cara kerjanya, singkatnya:
// 1. Foto diperkecil (maks. 400 px) supaya cepat.
// 2. Dicari bidang yang warnanya beda dari latar (meja), lalu bentuk segi empat terbesar di dalamnya.
// 3. Dicari juga garis lurus yang kuat (transformasi Hough) dan segi empat dari pertemuan garis-garis itu.
// 4. Calon terbaik dipilih dari seberapa kuat tepinya, lalu sudutnya diperhalus di foto ukuran besar.
// 5. Dari perbandingan sisi dan warnanya ditebak jenisnya: A4, F4, atau KTP/kartu.
import { makeCanvas as mk } from "../../../shared/lib/files.js";
import { dist } from "./geometry.js";

function boxBlur(a, w, h, r) {
  const t = new Float32Array(a.length);
  for (let y = 0; y < h; y++) {
    const o = y * w;
    let s = 0;
    for (let k = -r; k <= r; k++) s += a[o + Math.min(w - 1, Math.max(0, k))];
    for (let x = 0; x < w; x++) {
      t[o + x] = s / (2 * r + 1);
      s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += t[Math.min(h - 1, Math.max(0, k)) * w + x];
    for (let y = 0; y < h; y++) {
      a[y * w + x] = s / (2 * r + 1);
      s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x];
    }
  }
}
function otsu(a) {
  let mn = Infinity,
    mx = -Infinity;
  for (const v of a) {
    if (v < mn) mn = v;
    if (v > mx) mx = v;
  }
  const hs = new Float64Array(256),
    k = 255 / Math.max(1e-6, mx - mn);
  for (const v of a) hs[((v - mn) * k) | 0]++;
  let tot = a.length,
    sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hs[i];
  let sB = 0,
    wB = 0,
    best = 0,
    bi = 128;
  for (let i = 0; i < 256; i++) {
    wB += hs[i];
    if (!wB) continue;
    const wF = tot - wB;
    if (!wF) break;
    sB += i * hs[i];
    const mB = sB / wB,
      mF = (sum - sB) / wF,
      v = wB * wF * (mB - mF) * (mB - mF);
    if (v > best) {
      best = v;
      bi = i;
    }
  }
  return mn + (bi + 0.5) / k;
}
function morph(m, w, h, r, dil) {
  const t = new Uint8Array(m.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = dil ? 0 : 1;
      for (let k = -r; k <= r; k++) {
        const q = m[y * w + Math.min(w - 1, Math.max(0, x + k))];
        if (dil ? q : !q) {
          v = dil ? 1 : 0;
          break;
        }
      }
      t[y * w + x] = v;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = dil ? 0 : 1;
      for (let k = -r; k <= r; k++) {
        const q = t[Math.min(h - 1, Math.max(0, y + k)) * w + x];
        if (dil ? q : !q) {
          v = dil ? 1 : 0;
          break;
        }
      }
      m[y * w + x] = v;
    }
}
function comps(m, w, h, minA) {
  const n = w * h,
    lab = new Int32Array(n),
    st = new Int32Array(n),
    areas = [0];
  let nl = 0;
  for (let i = 0; i < n; i++) {
    if (!m[i] || lab[i]) continue;
    nl++;
    let sp = 0,
      a = 0;
    st[sp++] = i;
    lab[i] = nl;
    while (sp) {
      const j = st[--sp];
      a++;
      const x = j % w,
        y = (j / w) | 0;
      if (x > 0 && m[j - 1] && !lab[j - 1]) {
        lab[j - 1] = nl;
        st[sp++] = j - 1;
      }
      if (x < w - 1 && m[j + 1] && !lab[j + 1]) {
        lab[j + 1] = nl;
        st[sp++] = j + 1;
      }
      if (y > 0 && m[j - w] && !lab[j - w]) {
        lab[j - w] = nl;
        st[sp++] = j - w;
      }
      if (y < h - 1 && m[j + w] && !lab[j + w]) {
        lab[j + w] = nl;
        st[sp++] = j + w;
      }
    }
    areas.push(a);
  }
  const big = [];
  for (let l = 1; l <= nl; l++) if (areas[l] >= minA) big.push(l);
  big.sort((a, b) => areas[b] - areas[a]);
  return big.slice(0, 3).map((l) => {
    const pts = [],
      cmin = new Int32Array(w).fill(-1),
      cmax = new Int32Array(w);
    for (let y = 0; y < h; y++) {
      let a = -1,
        b = -1;
      for (let x = 0; x < w; x++)
        if (lab[y * w + x] === l) {
          if (a < 0) a = x;
          b = x;
          if (cmin[x] < 0) cmin[x] = y;
          cmax[x] = y;
        }
      if (a >= 0) pts.push([a, y + 0.5], [b + 1, y + 0.5]);
    }
    for (let x = 0; x < w; x++) if (cmin[x] >= 0) pts.push([x + 0.5, cmin[x]], [x + 0.5, cmax[x] + 1]);
    return { pts, area: areas[l] };
  });
}
function hull(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    lo = [],
    up = [];
  for (const p of P) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
    up.push(p);
  }
  lo.pop();
  up.pop();
  return lo.concat(up);
}
export function area(P) {
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
}
function orderQuad(q) {
  if (area(q) < 0) q = q.slice().reverse();
  let k = 0;
  for (let i = 1; i < 4; i++) if (q[i][0] + q[i][1] < q[k][0] + q[k][1]) k = i;
  return [0, 1, 2, 3].map((i) => q[(i + k) % 4]);
}
function fitQuad(c, w, h) {
  let H = hull(c.pts);
  if (H.length < 4) return null;
  const ha = Math.abs(area(H));
  if (H.length > 44) {
    const st = H.length / 44;
    H = Array.from({ length: 44 }, (_, i) => H[Math.floor(i * st)]);
  }
  const n = H.length;
  let best = 0,
    bq = null;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      for (let k = j + 1; k < n; k++)
        for (let l = k + 1; l < n; l++) {
          const a = H[i],
            b = H[j],
            cc = H[k],
            d = H[l];
          const s =
            Math.abs(
              a[0] * b[1] -
                b[0] * a[1] +
                (b[0] * cc[1] - cc[0] * b[1]) +
                (cc[0] * d[1] - d[0] * cc[1]) +
                (d[0] * a[1] - a[0] * d[1]),
            ) / 2;
          if (s > best) {
            best = s;
            bq = [a, b, cc, d];
          }
        }
  if (!bq) return null;
  const N = w * h,
    fill = c.area / best,
    qh = best / ha;
  if (best < 0.05 * N || best > 0.985 * N || fill < 0.78 || qh < 0.85) return null;
  if (bq.every((p) => (p[0] < 4 || p[0] > w - 4) && (p[1] < 4 || p[1] > h - 4))) return null;
  const q = refine(orderQuad(bq), c.pts, w, h);
  return { quad: q, score: Math.pow(Math.min(1, fill), 4) * Math.pow(Math.min(1, qh), 2) * Math.sqrt(best / N) };
}
function refine(q, pts, w, h) {
  const lines = [];
  for (let k = 0; k < 4; k++) {
    const a = q[k],
      b = q[(k + 1) % 4],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy) || 1,
      ux = dx / len,
      uy = dy / len,
      tol = Math.max(2.5, len * 0.02);
    let n = 0,
      mx = 0,
      my = 0;
    const sel = [];
    for (const p of pts) {
      const vx = p[0] - a[0],
        vy = p[1] - a[1],
        t = (vx * ux + vy * uy) / len,
        dd = Math.abs(vx * uy - vy * ux);
      if (t > 0.12 && t < 0.88 && dd < tol) {
        sel.push(p);
        mx += p[0];
        my += p[1];
        n++;
      }
    }
    if (n < 6) {
      lines.push([a, [ux, uy]]);
      continue;
    }
    mx /= n;
    my /= n;
    let sxx = 0,
      sxy = 0,
      syy = 0;
    for (const p of sel) {
      const X = p[0] - mx,
        Y = p[1] - my;
      sxx += X * X;
      sxy += X * Y;
      syy += Y * Y;
    }
    const an = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    lines.push([
      [mx, my],
      [Math.cos(an), Math.sin(an)],
    ]);
  }
  const out = [];
  for (let k = 0; k < 4; k++) {
    const L1 = lines[(k + 3) % 4],
      L2 = lines[k],
      p1 = L1[0],
      d1 = L1[1],
      p2 = L2[0],
      d2 = L2[1],
      cr = d1[0] * d2[1] - d1[1] * d2[0];
    let p = q[k];
    if (Math.abs(cr) > 1e-3) {
      const t = ((p2[0] - p1[0]) * d2[1] - (p2[1] - p1[1]) * d2[0]) / cr,
        r = [p1[0] + t * d1[0], p1[1] + t * d1[1]];
      if (dist(r, q[k]) < 0.08 * Math.min(w, h)) p = r;
    }
    out.push([Math.min(w, Math.max(0, p[0])), Math.min(h, Math.max(0, p[1]))]);
  }
  return out;
}
function sobel(R, G, B, w, h) {
  const n = w * h,
    gx = new Float32Array(n),
    gy = new Float32Array(n),
    mag = new Float32Array(n);
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      let bm = -1,
        bx = 0,
        by = 0;
      for (const a of [R, G, B]) {
        const X = a[i - w + 1] + 2 * a[i + 1] + a[i + w + 1] - (a[i - w - 1] + 2 * a[i - 1] + a[i + w - 1]),
          Y = a[i + w - 1] + 2 * a[i + w] + a[i + w + 1] - (a[i - w - 1] + 2 * a[i - w] + a[i - w + 1]),
          m = X * X + Y * Y;
        if (m > bm) {
          bm = m;
          bx = X;
          by = Y;
        }
      }
      gx[i] = bx;
      gy[i] = by;
      mag[i] = Math.sqrt(bm);
    }
  return { gx, gy, mag };
}
function hough(E, w, h, thr) {
  const { gx, gy, mag } = E,
    NT = 180,
    dg = Math.ceil(Math.hypot(w, h)),
    NR = 2 * dg + 1,
    acc = new Float32Array(NT * NR),
    cs = [],
    sn = [];
  for (let t = 0; t < NT; t++) {
    cs[t] = Math.cos((t * Math.PI) / 180);
    sn[t] = Math.sin((t * Math.PI) / 180);
  }
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x,
        m = mag[i];
      if (m < thr) continue;
      const a = Math.round(((Math.atan2(gy[i], gx[i]) * 180) / Math.PI + 360) % 180);
      for (let d = -6; d <= 6; d++) {
        const t = (a + d + 180) % 180;
        acc[t * NR + Math.round(x * cs[t] + y * sn[t]) + dg] += Math.min(m, thr * 4);
      }
    }
  const out = [];
  let mx0 = 0;
  for (let k = 0; k < 18; k++) {
    let bi = 0,
      bv = 0;
    for (let i = 0; i < acc.length; i++)
      if (acc[i] > bv) {
        bv = acc[i];
        bi = i;
      }
    if (!k) mx0 = bv;
    if (bv < mx0 * 0.12 || bv <= 0) break;
    const t = (bi / NR) | 0,
      r = (bi % NR) - dg;
    out.push({ t: (t * Math.PI) / 180, r });
    for (let dt = -5; dt <= 5; dt++) {
      let tt = t + dt,
        rr = r;
      if (tt < 0) {
        tt += 180;
        rr = -r;
      } else if (tt >= 180) {
        tt -= 180;
        rr = -r;
      }
      for (let dr = -7; dr <= 7; dr++) {
        const R2 = rr + dr + dg;
        if (R2 >= 0 && R2 < NR) acc[tt * NR + R2] = 0;
      }
    }
  }
  return out;
}
function lineX(a, b) {
  const c1 = Math.cos(a.t),
    s1 = Math.sin(a.t),
    c2 = Math.cos(b.t),
    s2 = Math.sin(b.t),
    d = c1 * s2 - s1 * c2;
  if (Math.abs(d) < 1e-6) return null;
  return [(a.r * s2 - b.r * s1) / d, (c1 * b.r - c2 * a.r) / d];
}
function convex(q) {
  let sg = 0;
  for (let i = 0; i < 4; i++) {
    const a = q[i],
      b = q[(i + 1) % 4],
      c = q[(i + 2) % 4],
      z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (!z) return false;
    if (!sg) sg = Math.sign(z);
    else if (Math.sign(z) !== sg) return false;
  }
  return true;
}
function houghQuads(L, w, h) {
  const ad = (a, b) => {
      let d = Math.abs(a.t - b.t) % Math.PI;
      return Math.min(d, Math.PI - d);
    },
    pairs = [],
    out = [];
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (ad(L[i], L[j]) < 0.5) pairs.push([L[i], L[j]]);
  for (let i = 0; i < pairs.length; i++)
    for (let j = i + 1; j < pairs.length; j++) {
      const [a, b] = pairs[i],
        [c, d] = pairs[j];
      if (a === c || a === d || b === c || b === d) continue;
      if (ad(a, c) < 0.85 || ad(b, d) < 0.85) continue;
      const q = [lineX(a, c), lineX(c, b), lineX(b, d), lineX(d, a)];
      if (q.some((p) => !p || p[0] < -w * 0.04 || p[0] > w * 1.04 || p[1] < -h * 0.04 || p[1] > h * 1.04)) continue;
      if (!convex(q)) continue;
      const A = Math.abs(area(q));
      if (A < 0.06 * w * h || A > 0.99 * w * h) continue;
      out.push(orderQuad(q.map((p) => [Math.min(w, Math.max(0, p[0])), Math.min(h, Math.max(0, p[1]))])));
    }
  return out;
}
function support(q, E, w, h, thr) {
  const { gx, gy, mag } = E;
  let tot = 0,
    mn = 1;
  for (let k = 0; k < 4; k++) {
    const a = q[k],
      b = q[(k + 1) % 4],
      len = dist(a, b) || 1,
      nx = -(b[1] - a[1]) / len,
      ny = (b[0] - a[0]) / len,
      N = 40;
    let ok = 0;
    for (let s = 0; s < N; s++) {
      const t = 0.06 + (0.88 * s) / (N - 1),
        px = a[0] + t * (b[0] - a[0]),
        py = a[1] + t * (b[1] - a[1]);
      let best = 0;
      for (let o = -2; o <= 2; o++) {
        const x = Math.round(px + o * nx),
          y = Math.round(py + o * ny);
        if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue;
        const i = y * w + x,
          m = mag[i];
        if (m < thr) continue;
        if (Math.abs(gx[i] * nx + gy[i] * ny) / m < 0.8) continue;
        if (m > best) best = m;
      }
      ok += Math.min(1, best / (thr * 2.5));
    }
    const sc = ok / N;
    tot += sc;
    if (sc < mn) mn = sc;
  }
  return (0.5 * tot) / 4 + 0.5 * mn;
}
function refineHi(c, q) {
  const s = Math.min(1, 1400 / Math.max(c.width, c.height)),
    w = Math.round(c.width * s),
    h = Math.round(c.height * s),
    sx = w / c.width,
    sy = h / c.height;
  const t = mk(w, h),
    x = t.getContext("2d", { willReadFrequently: true });
  x.imageSmoothingQuality = "high";
  x.drawImage(c, 0, 0, w, h);
  const p = x.getImageData(0, 0, w, h).data,
    g = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = 0.299 * p[i * 4] + 0.587 * p[i * 4 + 1] + 0.114 * p[i * 4 + 2];
  boxBlur(g, w, h, 1);
  const val = (X, Y) => {
    if (X < 0) X = 0;
    if (Y < 0) Y = 0;
    if (X > w - 1.001) X = w - 1.001;
    if (Y > h - 1.001) Y = h - 1.001;
    const x0 = X | 0,
      y0 = Y | 0,
      fx = X - x0,
      fy = Y - y0,
      i = y0 * w + x0;
    return g[i] * (1 - fx) * (1 - fy) + g[i + 1] * fx * (1 - fy) + g[i + w] * (1 - fx) * fy + g[i + w + 1] * fx * fy;
  };
  const Q = q.map((v) => [v[0] * sx, v[1] * sy]),
    R = Math.max(5, Math.round(Math.max(w, h) / 180)),
    lines = [];
  const cx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4,
    cy = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4;
  for (let k = 0; k < 4; k++) {
    const a = Q[k],
      b = Q[(k + 1) % 4],
      len = dist(a, b) || 1,
      ux = (b[0] - a[0]) / len,
      uy = (b[1] - a[1]) / len;
    let nx = -uy,
      ny = ux;
    const mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2;
    if ((mx - cx) * nx + (my - cy) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    const S = [];
    for (let si = 0; si < 60; si++) {
      const tt = 0.07 + (0.86 * si) / 59,
        px = a[0] + tt * (b[0] - a[0]),
        py = a[1] + tt * (b[1] - a[1]),
        ds = [];
      for (let o = -R; o <= R; o++)
        ds.push(val(px + (o + 1) * nx, py + (o + 1) * ny) - val(px + (o - 1) * nx, py + (o - 1) * ny));
      S.push({ px, py, ds });
    }
    let sg = 0;
    for (const e of S) {
      let bi = 0;
      for (let o = 0; o < e.ds.length; o++) if (Math.abs(e.ds[o]) > Math.abs(e.ds[bi])) bi = o;
      sg += Math.sign(e.ds[bi]);
    }
    sg = sg >= 0 ? 1 : -1;
    const pts = [];
    for (const e of S) {
      let bi = 0;
      for (let o = 1; o < e.ds.length; o++) if (sg * e.ds[o] > sg * e.ds[bi]) bi = o;
      if (sg * e.ds[bi] < 6) continue;
      let off = bi - R;
      if (bi > 0 && bi < e.ds.length - 1) {
        const l = sg * e.ds[bi - 1],
          m = sg * e.ds[bi],
          r = sg * e.ds[bi + 1],
          dn = l - 2 * m + r;
        if (dn < 0) off += (0.5 * (l - r)) / dn;
      }
      pts.push([e.px + off * nx, e.py + off * ny]);
    }
    let L = null;
    for (let it = 0; it < 3 && pts.length >= 10; it++) {
      let n = 0,
        mx2 = 0,
        my2 = 0;
      for (const p of pts) {
        mx2 += p[0];
        my2 += p[1];
        n++;
      }
      mx2 /= n;
      my2 /= n;
      let sxx = 0,
        sxy = 0,
        syy = 0;
      for (const p of pts) {
        const X = p[0] - mx2,
          Y = p[1] - my2;
        sxx += X * X;
        sxy += X * Y;
        syy += Y * Y;
      }
      const an = 0.5 * Math.atan2(2 * sxy, sxx - syy),
        dx = Math.cos(an),
        dy = Math.sin(an);
      L = [
        [mx2, my2],
        [dx, dy],
      ];
      const keep = pts.filter((p) => Math.abs((p[0] - mx2) * dy - (p[1] - my2) * dx) < 1.5);
      if (keep.length === pts.length || keep.length < 10) break;
      pts.length = 0;
      pts.push(...keep);
    }
    lines.push(L || [a, [ux, uy]]);
  }
  const out = [];
  for (let k = 0; k < 4; k++) {
    const L1 = lines[(k + 3) % 4],
      L2 = lines[k],
      p1 = L1[0],
      d1 = L1[1],
      p2 = L2[0],
      d2 = L2[1],
      cr = d1[0] * d2[1] - d1[1] * d2[0];
    let r = Q[k];
    if (Math.abs(cr) > 1e-3) {
      const tt = ((p2[0] - p1[0]) * d2[1] - (p2[1] - p1[1]) * d2[0]) / cr,
        z = [p1[0] + tt * d1[0], p1[1] + tt * d1[1]];
      if (dist(z, Q[k]) < R * 2.5) r = z;
    }
    out.push([Math.min(c.width, Math.max(0, r[0] / sx)), Math.min(c.height, Math.max(0, r[1] / sy))]);
  }
  return out;
}
export function detect(c) {
  const s = Math.min(1, 400 / Math.max(c.width, c.height)),
    w = Math.max(16, Math.round(c.width * s)),
    h = Math.max(16, Math.round(c.height * s));
  const sx = c.width / w,
    sy = c.height / h;
  const t = mk(w, h),
    x = t.getContext("2d", { willReadFrequently: true });
  x.imageSmoothingQuality = "high";
  x.drawImage(c, 0, 0, w, h);
  const px = x.getImageData(0, 0, w, h).data,
    n = w * h,
    R = new Float32Array(n),
    G = new Float32Array(n),
    B = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    R[i] = px[i * 4];
    G[i] = px[i * 4 + 1];
    B[i] = px[i * 4 + 2];
  }
  for (const a of [R, G, B]) boxBlur(a, w, h, 1);
  const E = sobel(R, G, B, w, h);
  for (const a of [R, G, B]) boxBlur(a, w, h, 2);
  const L = new Float32Array(n);
  for (let i = 0; i < n; i++) L[i] = 0.299 * R[i] + 0.587 * G[i] + 0.114 * B[i];
  const ms = Array.from(E.mag)
      .filter((v, i) => i % 7 === 0)
      .sort((a, b) => a - b),
    thr = Math.max(14, ms[Math.floor(ms.length * 0.99)] * 0.22);
  const bw = Math.max(2, Math.round(Math.min(w, h) * 0.03)),
    br = [],
    bgr = [],
    bb = [];
  for (let y = 0; y < h; y++)
    for (let xx = 0; xx < w; xx++)
      if (xx < bw || xx >= w - bw || y < bw || y >= h - bw) {
        const i = y * w + xx;
        br.push(R[i]);
        bgr.push(G[i]);
        bb.push(B[i]);
      }
  const med = (a) => {
      a.sort((p, q) => p - q);
      return a[a.length >> 1];
    },
    mr = med(br),
    mg = med(bgr),
    mb = med(bb);
  const D = new Float32Array(n);
  for (let i = 0; i < n; i++) D[i] = Math.hypot(R[i] - mr, G[i] - mg, B[i] - mb);
  const thrM = (a, t, up) => {
    const m = new Uint8Array(n);
    for (let i = 0; i < n; i++) m[i] = up ? (a[i] > t ? 1 : 0) : a[i] <= t ? 1 : 0;
    return m;
  };
  const tL = otsu(L),
    tD = otsu(D),
    masks = [thrM(L, tL, 1), thrM(L, tL, 0), thrM(D, tD, 1)],
    cands = [];
  for (const m of masks) {
    morph(m, w, h, 2, false);
    morph(m, w, h, 2, true);
    for (const cp of comps(m, w, h, n * 0.05)) {
      const r = fitQuad(cp, w, h);
      if (r) cands.push(r.quad);
    }
  }
  cands.push(...houghQuads(hough(E, w, h, thr), w, h));
  let best = null,
    bs = 0;
  for (const q of cands) {
    const A = Math.abs(area(q)) / n,
      sp = support(q, E, w, h, thr),
      sc = sp * sp * Math.sqrt(A);
    if (sp > 0.42 && sc > bs) {
      bs = sc;
      best = q;
    }
  }
  let quad,
    type = "auto";
  if (best) {
    quad = refineHi(
      c,
      best.map((p) => [p[0] * sx, p[1] * sy]),
    );
    const q = best,
      ew = (dist(q[0], q[1]) + dist(q[3], q[2])) / 2,
      eh = (dist(q[0], q[3]) + dist(q[1], q[2])) / 2,
      r = Math.max(ew, eh) / Math.max(1, Math.min(ew, eh));
    let sat = 0,
      lum = 0,
      k = 0;
    for (let u = 0.15; u < 0.86; u += 0.05)
      for (let v = 0.15; v < 0.86; v += 0.05) {
        const X = (1 - v) * ((1 - u) * q[0][0] + u * q[1][0]) + v * ((1 - u) * q[3][0] + u * q[2][0]),
          Y = (1 - v) * ((1 - u) * q[0][1] + u * q[1][1]) + v * ((1 - u) * q[3][1] + u * q[2][1]);
        const i = Math.min(h - 1, Math.max(0, Y | 0)) * w + Math.min(w - 1, Math.max(0, X | 0)),
          mx = Math.max(R[i], G[i], B[i]),
          mn = Math.min(R[i], G[i], B[i]);
        sat += (mx - mn) / Math.max(1, mx);
        lum += L[i];
        k++;
      }
    sat /= k;
    lum /= k;
    if (r > 1.33 && r < 1.48) type = "a4";
    else if (r >= 1.48 && r < 1.72) type = sat > 0.13 || lum < 150 ? "ktp" : "f4";
  } else
    quad = [
      [0, 0],
      [c.width, 0],
      [c.width, c.height],
      [0, c.height],
    ];
  return { quad, type };
}
