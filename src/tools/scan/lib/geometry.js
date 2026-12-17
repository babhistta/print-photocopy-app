// Perhitungan titik dan segi empat.
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Rata-rata panjang sisi mendatar dan tegak segi empat [kiri-atas, kanan-atas, kanan-bawah, kiri-bawah]. */
export function edges(q) {
  return [(dist(q[0], q[1]) + dist(q[3], q[2])) / 2, (dist(q[0], q[3]) + dist(q[1], q[2])) / 2];
}

/** Segi empat seluruh foto (tanpa dipotong). */
export const fullQuad = (w, h) => [
  [0, 0],
  [w, 0],
  [w, h],
  [0, h],
];
