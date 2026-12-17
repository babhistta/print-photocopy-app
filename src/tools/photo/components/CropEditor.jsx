// Bagian "2. Atur foto": geser/zoom foto di dalam kotaknya, dan atur warnanya.
import { useEffect, useRef } from "react";
import { useElementSize } from "../../../shared/hooks.js";
import { L } from "../../../shared/i18n.js";
import { PHOTO_LOOK } from "../lib/constants.js";
import { clampCenter, geo, imgStyle, wrapStyle } from "../lib/geometry.js";
import Slider from "./Slider.jsx";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * photo = foto yang sedang diatur, size = [lebar, tinggi] kotaknya dalam mm,
 * fit = "cover" atau "contain" (Utuh: tidak bisa digeser), faceGuide = tampilkan oval wajah (pas foto).
 * onChange(perubahan) mengubah foto. children = bagian tambahan di bawah (warna latar pas foto).
 */
export default function CropEditor({ photo: p, number, size, fit, faceGuide, hint, onChange, children }) {
  const wrap = useRef(null);
  const box = useRef(null);
  const drag = useRef(null);
  const { width } = useElementSize(wrap);
  const [w, h] = size;
  const locked = fit === "contain";

  // Ukuran kotak di layar: selebar panel, paling tinggi 300 piksel
  const A = width || 320;
  const ratio = w / h;
  let bw = A;
  let bh = A / ratio;
  if (bh > 300) {
    bh = 300;
    bw = 300 * ratio;
  }

  // Titik tengah baru, dibatasi supaya kotak selalu terisi foto
  const move = (patch) => onChange({ ...patch, ...clampCenter({ ...p, ...patch }, w, h) });

  // Roda mouse untuk zoom (harus non-pasif supaya halaman tidak ikut bergulir)
  const latest = useRef();
  latest.current = { p, locked, move };
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const wheel = (e) => {
      const { p, locked, move } = latest.current;
      if (locked) return;
      e.preventDefault();
      move({ zoom: clamp(p.zoom * (e.deltaY < 0 ? 1.05 : 1 / 1.05), 1, 4) });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  const g = geo(p, w, h, false, fit);

  return (
    <section>
      <h2>{L(`2. Atur foto ${number}`, `2. Adjust photo ${number}`)}</h2>
      <div ref={wrap}>
        <div
          ref={box}
          className={"crop" + (locked ? " lock" : "")}
          style={{ width: bw, height: bh }}
          tabIndex={0}
          aria-label={L("Atur posisi foto, seret atau pakai tombol panah", "Position the photo: drag or use the arrow keys")}
          onPointerDown={(e) => {
            if (locked) return;
            drag.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const dx = e.clientX - drag.current.x;
            const dy = e.clientY - drag.current.y;
            drag.current = { x: e.clientX, y: e.clientY };
            const r = e.currentTarget.getBoundingClientRect();
            const gc = geo(p, w, h, false, "cover");
            move({ cx: p.cx - dx / (gc.Wf * r.width), cy: p.cy - dy / (gc.Hf * r.height) });
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
            if (!d || locked) return;
            e.preventDefault();
            move({ cx: p.cx + d[0] * 0.01, cy: p.cy + d[1] * 0.01 });
          }}
        >
          <div className="iw" style={wrapStyle(g)}>
            <img src={p.url} alt="" style={imgStyle(g, p)} />
          </div>
          {faceGuide && <div className="gd" />}
        </div>
      </div>
      <p className="note">{hint}</p>
      <Slider
        label="Zoom"
        min={1}
        max={4}
        step={0.01}
        value={p.zoom}
        shown={Math.round(p.zoom * 100) + "%"}
        disabled={locked}
        onChange={(zoom) => move({ zoom })}
      />
      <Slider label={L("Kecerahan", "Brightness")} min={50} max={150} value={p.br} onChange={(br) => onChange({ br })} />
      <Slider label={L("Kontras", "Contrast")} min={50} max={150} value={p.ct} onChange={(ct) => onChange({ ct })} />
      <Slider label={L("Saturasi", "Saturation")} min={0} max={200} value={p.sa} onChange={(sa) => onChange({ sa })} />
      <div className="line">
        <label className="ck">
          <input type="checkbox" checked={p.gy} onChange={(e) => onChange({ gy: e.target.checked })} />{" "}
          {L("Hitam putih", "Black and white")}
        </label>
        <button type="button" onClick={() => onChange({ ...PHOTO_LOOK })}>
          {L("Atur ulang", "Reset")}
        </button>
      </div>
      {children}
    </section>
  );
}
