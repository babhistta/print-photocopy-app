// Tanda air: teks, ukuran, ketebalan, arah, warna.
import Segmented from "../../../../shared/components/Segmented.jsx";
import { L } from "../../../../shared/i18n.js";
import Range from "./Range.jsx";

const COLORS = ["#d61f26", "#1b5fbf", "#555555", "#000000"];

export default function WatermarkOptions({ opts, set }) {
  return (
    <>
      <div className="sec">
        <label className="lb" htmlFor="wmText">
          {L("Teks tanda air", "Watermark text")}
        </label>
        <input
          type="text"
          id="wmText"
          value={opts.text}
          placeholder={L("Contoh: Hanya untuk pendaftaran BPJS", "Example: For BPJS registration only")}
          onChange={(e) => set({ text: e.target.value })}
        />
      </div>
      <Range
        label={L("Ukuran huruf", "Font size")}
        min={16}
        max={110}
        value={opts.size}
        unit=" pt"
        onChange={(size) => set({ size })}
      />
      <Range
        label={L("Ketebalan", "Opacity")}
        min={5}
        max={80}
        value={opts.opacity}
        unit="%"
        onChange={(opacity) => set({ opacity })}
      />
      <div className="sec">
        <span className="lb">{L("Arah", "Direction")}</span>
        <Segmented
          options={[
            [45, L("Miring", "Diagonal")],
            [0, L("Datar", "Horizontal")],
          ]}
          value={opts.angle}
          onChange={(angle) => set({ angle })}
        />
      </div>
      <div className="sec">
        <span className="lb">{L("Warna", "Colour")}</span>
        <div className="seg">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className="cl"
              style={{ background: c }}
              aria-pressed={opts.color === c}
              aria-label={L(`Warna ${c}`, `Colour ${c}`)}
              onClick={() => set({ color: c })}
            />
          ))}
        </div>
      </div>
    </>
  );
}
