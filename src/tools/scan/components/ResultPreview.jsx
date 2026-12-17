// Panel kanan langkah 1: hasil scan dokumen yang dipilih, dengan tombol putar dan ukuran cetaknya.
import { useEffect, useRef } from "react";
import { L, num } from "../../../shared/i18n.js";
import { useDebounced, useElementSize } from "../../../shared/hooks.js";
import { DOC_TYPES } from "../lib/constants.js";
import { docMM } from "../lib/docSize.js";
import { preview } from "../lib/process.js";
import { fitCanvas } from "../lib/canvasView.js";

export default function ResultPreview({ doc, onRotate }) {
  const wrapRef = useRef(null);
  const cvRef = useRef(null);
  const size = useElementSize(wrapRef);
  // Menunggu sebentar setelah perubahan terakhir, supaya slider tetap lancar digeser.
  const d = useDebounced(doc, 60);

  useEffect(() => {
    const { x, W, H } = fitCanvas(cvRef.current, size.width, size.height);
    if (!d || !W || !H) return;
    const cv = preview(d);
    const pad = 22;
    const s = Math.min((W - 2 * pad) / cv.width, (H - 2 * pad) / cv.height);
    const w = cv.width * s;
    const h = cv.height * s;
    const ox = (W - w) / 2;
    const oy = (H - h) / 2;
    x.shadowColor = "rgba(0,0,0,.25)";
    x.shadowBlur = 12;
    x.shadowOffsetY = 2;
    x.fillStyle = "#fff";
    x.fillRect(ox, oy, w, h);
    x.shadowColor = "transparent";
    x.imageSmoothingQuality = "high";
    x.drawImage(cv, ox, oy, w, h);
  }, [d, size]);

  let info = "";
  if (doc) {
    const m = docMM(doc);
    const typeName = DOC_TYPES.find((t) => t[0] === doc.type)[1];
    info =
      typeName +
      L(" · ukuran cetak ", " · print size ") +
      `${num(m.W)} × ${num(m.H)} mm` +
      (doc.type === "auto"
        ? L(
            " (ukuran perkiraan, pilih jenis dokumen supaya ukuran cetaknya tepat)",
            " (estimated; choose the document type so the print size is exact)",
          )
        : "");
  }

  return (
    <div className="pane">
      <div className="ph">
        {L("Hasil", "Result")}
        <span className="sp" />
        <button type="button" title={L("Putar ke kiri", "Rotate left")} onClick={() => onRotate(270)}>
          ↺ {L("Putar kiri", "Rotate left")}
        </button>
        <button type="button" title={L("Putar ke kanan", "Rotate right")} onClick={() => onRotate(90)}>
          {L("Putar kanan", "Rotate right")} ↻
        </button>
      </div>
      <div className="cv result" ref={wrapRef}>
        <canvas ref={cvRef} />
      </div>
      <div className="hint">{info}</div>
    </div>
  );
}
