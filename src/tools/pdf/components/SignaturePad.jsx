// Kotak putih untuk menggambar tanda tangan dengan mouse atau pena.
import { useEffect, useRef, useState } from "react";
import { L } from "../../../shared/i18n.js";
import { loadImage, makeCanvas } from "../../../shared/lib/files.js";
import { Modal } from "./Modal.jsx";

const INKS = ["#000000", "#1b5fbf"];

/** onUse(gambar) dipanggil dengan tanda tangan yang sudah dipotong rapat. */
export default function SignaturePad({ onUse, onCancel }) {
  const pad = useRef(null);
  const [ink, setInk] = useState(INKS[0]);
  const state = useRef({ down: false, last: null, used: false });

  useEffect(() => {
    const x = pad.current.getContext("2d");
    x.lineCap = "round";
    x.lineJoin = "round";
    x.lineWidth = 5;
  }, []);

  const point = (e) => {
    const c = pad.current;
    const r = c.getBoundingClientRect();
    return [((e.clientX - r.left) * c.width) / r.width, ((e.clientY - r.top) * c.height) / r.height];
  };

  function down(e) {
    const x = pad.current.getContext("2d");
    const s = state.current;
    s.down = s.used = true;
    s.last = point(e);
    pad.current.setPointerCapture(e.pointerId);
    x.strokeStyle = x.fillStyle = ink;
    x.beginPath();
    x.arc(s.last[0], s.last[1], 2.5, 0, 7);
    x.fill();
  }
  function move(e) {
    const s = state.current;
    if (!s.down) return;
    const x = pad.current.getContext("2d");
    const p = point(e);
    x.beginPath();
    x.moveTo(...s.last);
    x.lineTo(...p);
    x.stroke();
    s.last = p;
  }
  function clear() {
    const c = pad.current;
    c.getContext("2d").clearRect(0, 0, c.width, c.height);
    state.current.used = false;
  }
  async function use() {
    if (!state.current.used) return onCancel();
    // Potong rapat di sekitar coretan
    const c = pad.current;
    const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width;
    let y0 = c.height;
    let x1 = 0;
    let y1 = 0;
    for (let y = 0; y < c.height; y++)
      for (let x = 0; x < c.width; x++)
        if (d[(y * c.width + x) * 4 + 3]) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    const out = makeCanvas(x1 - x0 + 12, y1 - y0 + 12);
    out.getContext("2d").drawImage(c, x0 - 6, y0 - 6, out.width, out.height, 0, 0, out.width, out.height);
    onUse(await loadImage(out.toDataURL("image/png")));
  }

  return (
    <Modal
      title={L("Gambar tanda tangan", "Draw a signature")}
      z={70}
      onEscape={onCancel}
      tools={
        <>
          <span className="sp" />
          {INKS.map((c) => (
            <button
              key={c}
              type="button"
              className="cl"
              style={{ background: c }}
              aria-pressed={ink === c}
              aria-label={L(`Tinta ${c}`, `Ink ${c}`)}
              onClick={() => setInk(c)}
            />
          ))}
        </>
      }
      footer={
        <>
          <button type="button" style={{ marginRight: "auto" }} onClick={clear}>
            {L("Ulangi", "Clear")}
          </button>
          <button type="button" onClick={onCancel}>
            {L("Batal", "Cancel")}
          </button>
          <button type="button" className="pri" onClick={use}>
            {L("Pakai", "Use")}
          </button>
        </>
      }
    >
      <div className="mbd">
        <canvas
          ref={pad}
          className="pad"
          width="1200"
          height="440"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={() => (state.current.down = false)}
        />
        <div className="note" style={{ marginTop: 6 }}>
          {L("Tanda tangan dengan mouse atau pena di kotak putih.", "Sign with the mouse or a pen in the white box.")}
        </div>
      </div>
    </Modal>
  );
}
