// Warna latar pas foto: Asli, Merah, Biru, Putih, atau warna lain.
import { L } from "../../../shared/i18n.js";
import ColorInput from "./ColorInput.jsx";
import { BACKGROUNDS } from "../lib/constants.js";
import Slider from "./Slider.jsx";

/**
 * photo = foto yang sedang diatur, busy = sedang memproses, status = teks keadaan.
 * onPick(warna atau null), onEdge(angka Batas tepi), onApplyAll() = warna ini untuk semua foto.
 */
export default function BackgroundPicker({ photo: p, photoCount, busy, status, onPick, onEdge, onApplyAll }) {
  const cur = p.bg;
  const custom = cur && !BACKGROUNDS.some(([c]) => c === cur);
  return (
    <div className="bgx">
      <div className="bgh">
        <b>{L("Warna latar", "Background colour")}</b>
        <span role="status">{status}</span>
      </div>
      <div className="sw bgsw">
        <button type="button" className="asli" aria-pressed={!cur} disabled={busy} onClick={() => onPick(null)}>
          {L("Asli", "Original")}
        </button>
        {BACKGROUNDS.map(([c, name]) => (
          <button
            key={c}
            type="button"
            style={{ background: c }}
            title={name}
            aria-label={name}
            aria-pressed={cur === c}
            disabled={busy}
            onClick={() => onPick(c)}
          />
        ))}
        <ColorInput
          value={cur || "#d61f26"}
          title={L("Warna lain", "Other colour")}
          label={L("Warna latar lain", "Other background colour")}
          disabled={busy}
          style={custom ? { boxShadow: "0 0 0 2px var(--ac)" } : undefined}
          onPick={onPick}
        />
      </div>
      {cur && <Slider label={L("Batas tepi", "Edge")} min={0} max={100} value={p.bgT} disabled={busy} onChange={onEdge} />}
      <p className="note bgn">
        {cur
          ? L(
              "Periksa pinggir rambut dan bahu. Geser Batas tepi kalau masih ada sisa latar lama atau rambut ikut terpotong.",
              "Check the edges of the hair and shoulders. Move Edge if some of the old background remains or hair gets cut off.",
            )
          : L(
              "Latar diganti otomatis. Hasil paling rapi kalau foto aslinya berlatar polos.",
              "The background is replaced automatically. It works best when the original background is plain.",
            )}
      </p>
      {photoCount > 1 && cur && (
        <button type="button" className="test" disabled={busy} onClick={onApplyAll}>
          {L("Terapkan warna ini ke semua foto", "Apply this colour to all photos")}
        </button>
      )}
    </div>
  );
}
