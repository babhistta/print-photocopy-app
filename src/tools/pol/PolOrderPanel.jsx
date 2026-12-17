// Pesanan polaroid: jenis (Instax Mini, Square, ...), warna bingkai, tulisan tangan.
import { L } from "../../shared/i18n.js";
import { FRAMES, POL } from "../photo/lib/constants.js";

export default function PolOrderPanel({ settings, set }) {
  return (
    <>
      <label className="fl">
        {L("Jenis", "Type")}
        <select value={settings.pol} onChange={(e) => set({ pol: e.target.value })}>
          {Object.entries(POL).map(([k, v]) => (
            <option key={k} value={k}>
              {v.n} ({v.d})
            </option>
          ))}
        </select>
      </label>
      <div className="fl">
        {L("Warna bingkai", "Frame colour")}
        <div className="sw">
          {FRAMES.map(([c, name]) => (
            <button
              key={c}
              type="button"
              style={{ background: c }}
              aria-label={name}
              aria-pressed={settings.frame === c}
              onClick={() => set({ frame: c })}
            />
          ))}
          <input
            type="color"
            value={settings.frame}
            aria-label={L("Warna lain", "Other colour")}
            onChange={(e) => set({ frame: e.target.value })}
          />
        </div>
      </div>
      <label className="ck">
        <input type="checkbox" checked={settings.capOn} onChange={(e) => set({ capOn: e.target.checked })} />{" "}
        {L("Tulisan tangan di bagian bawah", "Handwritten caption at the bottom")}
      </label>
    </>
  );
}
