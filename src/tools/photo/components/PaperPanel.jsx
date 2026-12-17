// Bagian "Kertas": ukuran, arah, margin, jarak antar foto, garis potong, tes margin.
import Segmented from "../../../shared/components/Segmented.jsx";
import { L } from "../../../shared/i18n.js";
import { PAPERS } from "../lib/constants.js";

/** Angka cepat di bawah kolom margin/jarak */
function Chips({ values, value, onChange }) {
  return (
    <div className="mini">
      {values.map((v) => (
        <button key={v} type="button" aria-pressed={+value === v} onClick={() => onChange(v)}>
          {v}
        </button>
      ))}
    </div>
  );
}

/**
 * paper = { paper, or, mg, gp, bd }, setPaper(perubahan); look = { lines, outline }, setLook(perubahan)
 * border = tampilkan pilihan bingkai putih tiap foto (paper.bd)
 */
export default function PaperPanel({ number, paper, setPaper, border, look, setLook, onTest }) {
  return (
    <section>
      <h2>{L(`${number}. Kertas`, `${number}. Paper`)}</h2>
      <label className="fl">
        {L("Ukuran kertas", "Paper size")}
        <select value={paper.paper} onChange={(e) => setPaper({ paper: e.target.value })}>
          {Object.entries(PAPERS).map(([k, v]) => (
            <option key={k} value={k}>
              {v[2]}
            </option>
          ))}
        </select>
      </label>
      <Segmented
        className="seg"
        options={[
          ["a", L("Otomatis", "Automatic")],
          ["p", "Portrait"],
          ["l", L("Horizontal", "Landscape")],
        ]}
        value={paper.or}
        onChange={(or) => setPaper({ or })}
      />
      <div className="grid2">
        <div className="fl">
          <label htmlFor="mg">{L("Margin tepi (mm)", "Edge margin (mm)")}</label>
          <input
            type="number"
            id="mg"
            min="0"
            max="30"
            step="0.5"
            value={paper.mg}
            onChange={(e) => setPaper({ mg: +e.target.value })}
          />
          <Chips values={[0, 1, 2, 3, 5]} value={paper.mg} onChange={(mg) => setPaper({ mg })} />
        </div>
        <div className="fl">
          <label htmlFor="gp">{L("Jarak antar foto (mm)", "Gap between photos (mm)")}</label>
          <input
            type="number"
            id="gp"
            min="0"
            max="15"
            step="0.5"
            value={paper.gp}
            onChange={(e) => setPaper({ gp: +e.target.value })}
          />
          <Chips values={[0, 1, 2, 3]} value={paper.gp} onChange={(gp) => setPaper({ gp })} />
        </div>
      </div>
      {border && (
        <div className="fl">
          <label htmlFor="bd">{L("Bingkai putih tiap foto (mm)", "White border on each photo (mm)")}</label>
          <input
            type="number"
            id="bd"
            min="0"
            max="5"
            step="0.5"
            value={paper.bd || 0}
            onChange={(e) => setPaper({ bd: Math.min(5, Math.max(0, +e.target.value || 0)) })}
          />
          <Chips values={[0, 0.5, 1, 2]} value={paper.bd || 0} onChange={(bd) => setPaper({ bd })} />
          <small className="hint">
            {L(
              "Ukuran foto tetap, misalnya 3×4 cm; pinggiran putih ada di dalamnya. Garis potong di tepi luar bingkai.",
              "The photo size stays the same, e.g. 3×4 cm; the white border sits inside it. Cut along the outer edge of the border.",
            )}
          </small>
        </div>
      )}
      <label className="ck">
        <input type="checkbox" checked={look.lines} onChange={(e) => setLook({ lines: e.target.checked })} />{" "}
        {L("Garis jalur potong sampai tepi kertas", "Cutting guides to the paper edge")}
      </label>
      <label className="ck">
        <input type="checkbox" checked={look.outline} onChange={(e) => setLook({ outline: e.target.checked })} />{" "}
        {L("Garis tepi tiap foto", "Outline around each photo")}
      </label>
      <button type="button" className="test" onClick={onTest}>
        {L("Cetak tes margin printer", "Print a printer margin test")}
      </button>
    </section>
  );
}
