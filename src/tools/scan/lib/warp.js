// Meluruskan dokumen: bagian foto di dalam empat sudut ditarik jadi persegi panjang (transformasi perspektif).

function solve8(A, B) {
  for (let i = 0; i < 8; i++) {
    let m = i;
    for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]];
    [B[i], B[m]] = [B[m], B[i]];
    const p = A[i][i] || 1e-12;
    for (let r = 0; r < 8; r++) {
      if (r === i) continue;
      const f = A[r][i] / p;
      if (!f) continue;
      for (let c = i; c < 8; c++) A[r][c] -= f * A[i][c];
      B[r] -= f * B[i];
    }
  }
  return B.map((b, i) => b / A[i][i]);
}
function homog(src, dst) {
  const A = [],
    B = [];
  for (let k = 0; k < 4; k++) {
    const [x, y] = src[k],
      [u, v] = dst[k];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    B.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    B.push(v);
  }
  return solve8(A, B);
}
export function warp(sd, q, W, H) {
  const e0 = W * 0.004,
    e1 = H * 0.004,
    [a, b, c, d, e, f, g, h] = homog(
      [
        [-e0, -e1],
        [W + e0, -e1],
        [W + e0, H + e1],
        [-e0, H + e1],
      ],
      q,
    ),
    out = new ImageData(W, H),
    o = out.data,
    s = sd.data,
    sw = sd.width,
    sh = sd.height,
    mx = sw - 1.001,
    my = sh - 1.001,
    row = sw * 4;
  let i = 0;
  for (let y = 0; y < H; y++) {
    const yy = y + 0.5;
    for (let x = 0; x < W; x++, i += 4) {
      const xx = x + 0.5,
        den = g * xx + h * yy + 1;
      let u = (a * xx + b * yy + c) / den - 0.5,
        v = (d * xx + e * yy + f) / den - 0.5;
      if (u < 0) u = 0;
      else if (u > mx) u = mx;
      if (v < 0) v = 0;
      else if (v > my) v = my;
      const x0 = u | 0,
        y0 = v | 0,
        fx = u - x0,
        fy = v - y0,
        p = (y0 * sw + x0) * 4,
        p2 = p + row,
        w00 = (1 - fx) * (1 - fy),
        w10 = fx * (1 - fy),
        w01 = (1 - fx) * fy,
        w11 = fx * fy;
      o[i] = s[p] * w00 + s[p + 4] * w10 + s[p2] * w01 + s[p2 + 4] * w11;
      o[i + 1] = s[p + 1] * w00 + s[p + 5] * w10 + s[p2 + 1] * w01 + s[p2 + 5] * w11;
      o[i + 2] = s[p + 2] * w00 + s[p + 6] * w10 + s[p2 + 2] * w01 + s[p2 + 6] * w11;
      o[i + 3] = 255;
    }
  }
  return out;
}
