// Posisi foto di dalam kotaknya (zoom dan geser), dipakai di pratinjau, editor, dan PDF.
//
// Foto punya titik tengah (cx, cy, 0-1 dari kiri/atas foto) dan zoom.
// "cover" = foto memenuhi kotak (sisanya terpotong), "contain" = foto utuh (sisanya putih).

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * p = foto { iw, ih (ukuran piksel), cx, cy, zoom }, w × h = ukuran kotak, rot = foto diputar 90°.
 * Hasil: lebar/tinggi foto relatif terhadap kotak (Wf, Hf), letak kiri/atas (l, t).
 */
export function geo(p, w, h, rot, mode) {
  const ew = rot ? p.ih : p.iw;
  const eh = rot ? p.iw : p.ih;
  const cx = rot ? 1 - p.cy : p.cx;
  const cy = rot ? p.cx : p.cy;
  const s = mode === "contain" ? Math.min(w / ew, h / eh) : Math.max(w / ew, h / eh) * p.zoom;
  const Wf = (s * ew) / w;
  const Hf = (s * eh) / h;
  const l = mode === "contain" ? (1 - Wf) / 2 : clamp(0.5 - cx * Wf, 1 - Wf, 0);
  const t = mode === "contain" ? (1 - Hf) / 2 : clamp(0.5 - cy * Hf, 1 - Hf, 0);
  return { Wf, Hf, l, t, rot, ar: (Hf * h) / (Wf * w) };
}

/** Titik tengah yang dibatasi supaya tidak ada bagian kosong di kotak. */
export function clampCenter(p, w, h) {
  const g = geo(p, w, h, false, "cover");
  return {
    cx: g.Wf > 1 ? clamp(p.cx, 0.5 / g.Wf, 1 - 0.5 / g.Wf) : 0.5,
    cy: g.Hf > 1 ? clamp(p.cy, 0.5 / g.Hf, 1 - 0.5 / g.Hf) : 0.5,
  };
}

/** Filter warna (kecerahan, kontras, saturasi, hitam putih) untuk CSS dan kanvas. */
export const photoFilter = (p) => `brightness(${p.br}%) contrast(${p.ct}%) saturate(${p.gy ? 0 : p.sa}%)`;

/** Gaya CSS pembungkus foto di dalam kotaknya. */
export const wrapStyle = (g) => ({
  left: g.l * 100 + "%",
  top: g.t * 100 + "%",
  width: g.Wf * 100 + "%",
  height: g.Hf * 100 + "%",
});

/** Gaya CSS foto (diputar kalau perlu). */
export const imgStyle = (g, p) => ({
  ...(g.rot
    ? {
        width: g.ar * 100 + "%",
        height: 100 / g.ar + "%",
        left: "50%",
        top: "50%",
        transform: "translate(-50%,-50%) rotate(90deg)",
      }
    : { width: "100%", height: "100%", left: 0, top: 0 }),
  filter: photoFilter(p),
});

/** Warna tulisan yang terbaca di atas warna bingkai (gelap di bingkai terang, terang di bingkai gelap). */
export const inkOn = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 120 ? "#f2f2f2" : "#2a2a2a";
};
