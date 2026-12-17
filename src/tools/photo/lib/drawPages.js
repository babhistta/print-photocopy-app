// Menggambar lembar-lembar ke kanvas 300 dpi untuk disimpan sebagai PDF.
import { makeCanvas } from "../../../shared/lib/files.js";
import { POL } from "./constants.js";
import { cutLines } from "./layout.js";
import { geo, inkOn, photoFilter } from "./geometry.js";

function drawPhoto(x, p, X, Y, w, h, rot, fit, s) {
  const g = geo(p, w, h, rot, fit);
  const WW = g.Wf * w * s;
  const HH = g.Hf * h * s;
  const X0 = X * s + g.l * w * s;
  const Y0 = Y * s + g.t * h * s;
  x.save();
  x.beginPath();
  x.rect(X * s, Y * s, w * s, h * s);
  x.clip();
  x.filter = photoFilter(p);
  if (rot) {
    x.translate(X0 + WW / 2, Y0 + HH / 2);
    x.rotate(Math.PI / 2);
    x.drawImage(p.img, -HH / 2, -WW / 2, HH, WW);
  } else {
    x.drawImage(p.img, X0, Y0, WW, HH);
  }
  x.restore();
}

/**
 * lay = hasil layout(), photoOf(id) = foto, look = { mode, fit, pol, frame, capOn, lines, outline, border (mm) }
 * Mengembalikan daftar kanvas, satu per lembar.
 */
export async function drawPages(lay, photoOf, look) {
  try {
    await document.fonts.load("500 40px Caveat"); // huruf tulisan tangan polaroid
  } catch {
    /* tetap lanjut dengan huruf cadangan */
  }
  const s = 300 / 25.4; // piksel per mm pada 300 dpi
  const t = POL[look.pol];
  return lay.pages.map((page) => {
    const c = makeCanvas(Math.round(lay.W * s), Math.round(lay.H * s));
    const x = c.getContext("2d");
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    if (look.lines) {
      const [xs, ys] = cutLines(page);
      x.strokeStyle = "#8a8a8a";
      x.lineWidth = 0.2 * s;
      x.beginPath();
      xs.forEach((v) => {
        x.moveTo(v * s, 0);
        x.lineTo(v * s, c.height);
      });
      ys.forEach((v) => {
        x.moveTo(0, v * s);
        x.lineTo(c.width, v * s);
      });
      x.stroke();
    }
    for (const q of page) {
      const p = photoOf(q.pid);
      if (!p) continue;
      if (look.mode === "pol") {
        x.fillStyle = look.frame;
        x.fillRect(q.x * s, q.y * s, q.w * s, q.h * s);
        drawPhoto(x, p, q.x + t.x, q.y + t.y, t.iw, t.ih, false, "cover", s);
        if (look.capOn && p.cap) {
          const bottom = t.h - t.y - t.ih;
          x.fillStyle = inkOn(look.frame);
          x.font = `500 ${Math.min(6, bottom * 0.36) * s}px Caveat, cursive`;
          x.textAlign = "center";
          x.textBaseline = "middle";
          x.fillText(p.cap, (q.x + q.w / 2) * s, (q.y + t.y + t.ih + bottom / 2) * s, (q.w - 6) * s);
        }
      } else {
        x.fillStyle = "#fff";
        x.fillRect(q.x * s, q.y * s, q.w * s, q.h * s);
        const b = look.border || 0; // bingkai putih di dalam kotak
        drawPhoto(x, p, q.x + b, q.y + b, q.w - 2 * b, q.h - 2 * b, q.rot, look.fit, s);
      }
      if (look.outline) {
        x.strokeStyle = "#8a8a8a";
        x.lineWidth = Math.max(1, 0.1 * s);
        x.strokeRect(q.x * s, q.y * s, q.w * s, q.h * s);
      }
    }
    return c;
  });
}
