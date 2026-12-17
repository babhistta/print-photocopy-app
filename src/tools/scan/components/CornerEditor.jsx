// Panel kiri langkah 1: foto asli dengan empat titik kuning di sudut dokumen.
// Titik sudut dan tanda di tengah tiap sisi bisa digeser. Saat menggeser, kaca pembesar tampil di pojok.
import { useEffect, useReducer, useRef, useState } from "react";
import { useElementSize } from "../../../shared/hooks.js";
import { dist } from "../lib/geometry.js";
import { fitCanvas } from "../lib/canvasView.js";

const YELLOW = "#F4B517";

export default function CornerEditor({ doc, onChange }) {
  const wrapRef = useRef(null);
  const cvRef = useRef(null);
  const size = useElementSize(wrapRef);
  const [hover, setHover] = useState(-1);
  const [, redraw] = useReducer((n) => n + 1, 0);
  // Selama digeser, sudut disimpan di sini dulu; ke dokumen dikirim sesekali (pratinjau) dan saat dilepas.
  const drag = useRef(null);
  const view = useRef({ s: 1, ox: 0, oy: 0 });
  const timer = useRef(0);

  const quad = drag.current?.quad || doc?.quad;
  const toView = (p) => [view.current.ox + p[0] * view.current.s, view.current.oy + p[1] * view.current.s];

  /** 0–3: titik sudut, 4–7: tanda di tengah sisi. */
  function handles(q) {
    const v = q.map(toView);
    const hs = v.slice();
    for (let k = 0; k < 4; k++) {
      const a = v[k];
      const b = v[(k + 1) % 4];
      hs.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    }
    return hs;
  }

  // Gambar ulang setiap kali ada perubahan.
  useEffect(() => {
    const { x, W, H } = fitCanvas(cvRef.current, size.width, size.height);
    if (!doc || !W || !H) return;
    const pad = 26;
    const s = Math.min((W - 2 * pad) / doc.W, (H - 2 * pad) / doc.H);
    view.current = { s, ox: (W - doc.W * s) / 2, oy: (H - doc.H * s) / 2 };
    const { ox, oy } = view.current;
    x.imageSmoothingQuality = "high";
    x.drawImage(doc.src, ox, oy, doc.W * s, doc.H * s);

    // bagian di luar dokumen digelapkan
    const q = quad.map(toView);
    x.beginPath();
    x.rect(0, 0, W, H);
    x.moveTo(q[0][0], q[0][1]);
    for (let k = 1; k < 4; k++) x.lineTo(q[k][0], q[k][1]);
    x.closePath();
    x.fillStyle = "rgba(8,30,28,.55)";
    x.fill("evenodd");
    x.beginPath();
    x.moveTo(q[0][0], q[0][1]);
    for (let k = 1; k < 4; k++) x.lineTo(q[k][0], q[k][1]);
    x.closePath();
    x.lineWidth = 2;
    x.strokeStyle = YELLOW;
    x.stroke();

    const active = (k) => hover === k || drag.current?.h === k;
    const hs = handles(quad);
    for (let k = 4; k < 8; k++) {
      const [hx, hy] = hs[k];
      const a = q[k - 4];
      const b = q[(k - 3) % 4];
      x.save();
      x.translate(hx, hy);
      x.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
      x.beginPath();
      x.roundRect(-11, -4, 22, 8, 4);
      x.fillStyle = active(k) ? YELLOW : "#fff";
      x.fill();
      x.strokeStyle = YELLOW;
      x.lineWidth = 2;
      x.stroke();
      x.restore();
    }
    for (let k = 0; k < 4; k++) {
      const [hx, hy] = hs[k];
      x.beginPath();
      x.arc(hx, hy, active(k) ? 11 : 9, 0, 7);
      x.fillStyle = "rgba(244,181,23,.35)";
      x.fill();
      x.lineWidth = 2.5;
      x.strokeStyle = "#fff";
      x.stroke();
      x.beginPath();
      x.arc(hx, hy, 3, 0, 7);
      x.fillStyle = "#fff";
      x.fill();
    }
    if (drag.current) drawLoupe(x, W, H);
  });

  // Kaca pembesar di sekitar titik yang sedang digeser.
  function drawLoupe(x, W, H) {
    const h = drag.current.h;
    const f = h < 4 ? quad[h] : [(quad[h - 4][0] + quad[(h - 3) % 4][0]) / 2, (quad[h - 4][1] + quad[(h - 3) % 4][1]) / 2];
    const v = toView(f);
    const r = 72;
    const zoom = Math.max(3, (1.2 / view.current.s) * 0.9);
    const cx = v[0] < W / 2 && v[1] < H / 2 ? W - r - 12 : r + 12;
    const cy = r + 12;
    const k = zoom * view.current.s;
    x.save();
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.clip();
    x.fillStyle = "#222";
    x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    x.drawImage(doc.src, f[0] - r / k, f[1] - r / k, (2 * r) / k, (2 * r) / k, cx - r, cy - r, 2 * r, 2 * r);
    const L = (p) => [cx + (p[0] - f[0]) * k, cy + (p[1] - f[1]) * k];
    const q = quad.map(L);
    x.beginPath();
    x.moveTo(q[0][0], q[0][1]);
    for (let i = 1; i < 4; i++) x.lineTo(q[i][0], q[i][1]);
    x.closePath();
    x.strokeStyle = YELLOW;
    x.lineWidth = 1.5;
    x.stroke();
    x.strokeStyle = "rgba(255,255,255,.9)";
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(cx - 10, cy);
    x.lineTo(cx + 10, cy);
    x.moveTo(cx, cy - 10);
    x.lineTo(cx, cy + 10);
    x.stroke();
    x.restore();
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.lineWidth = 3;
    x.strokeStyle = "#fff";
    x.stroke();
  }

  const pointOf = (e) => {
    const r = cvRef.current.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  function hitTest(p) {
    if (!doc) return -1;
    let best = -1;
    let bestD = 1e9;
    handles(quad).forEach((h, i) => {
      const d = dist(h, p);
      const limit = i < 4 ? 22 : 16;
      if (d < limit && d < bestD - (i < 4 ? 6 : 0)) {
        bestD = d;
        best = i;
      }
    });
    return best;
  }

  function onPointerDown(e) {
    const p = pointOf(e);
    const h = hitTest(p);
    if (h < 0) return;
    drag.current = { h, p0: p, q0: doc.quad.map((a) => a.slice()), quad: doc.quad };
    cvRef.current.setPointerCapture(e.pointerId);
    e.preventDefault();
    redraw();
  }
  function onPointerMove(e) {
    const p = pointOf(e);
    const d = drag.current;
    if (!d) {
      const h = hitTest(p);
      if (h !== hover) setHover(h);
      return;
    }
    const dx = (p[0] - d.p0[0]) / view.current.s;
    const dy = (p[1] - d.p0[1]) / view.current.s;
    const q = d.q0.map((a) => a.slice());
    const move = (i) => {
      q[i] = [Math.min(doc.W, Math.max(0, d.q0[i][0] + dx)), Math.min(doc.H, Math.max(0, d.q0[i][1] + dy))];
    };
    if (d.h < 4) move(d.h);
    else {
      move(d.h - 4);
      move((d.h - 3) % 4);
    }
    d.quad = q;
    redraw();
    // pratinjau hasil diperbarui kalau tangan berhenti sebentar
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange(q), 160);
  }
  function endDrag() {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    clearTimeout(timer.current);
    onChange(d.quad);
    redraw();
  }

  const cursor = drag.current ? "grabbing" : hover >= 0 ? "grab" : "default";
  return (
    <div className="cv" ref={wrapRef}>
      <canvas
        ref={cvRef}
        style={{ cursor }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
    </div>
  );
}
