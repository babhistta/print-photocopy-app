// Kompres PDF: tingkat kompres, batas ukuran file, hitam putih.
import Segmented from "../../../../shared/components/Segmented.jsx";
import { L } from "../../../../shared/i18n.js";

export default function CompressOptions({ opts, set }) {
  const targets = [
    [0, L("Tanpa batas", "No limit")],
    [200, L("Maksimal 200 KB", "Up to 200 KB")],
    [500, L("Maksimal 500 KB", "Up to 500 KB")],
    [1024, L("Maksimal 1 MB", "Up to 1 MB")],
    [2048, L("Maksimal 2 MB", "Up to 2 MB")],
  ];
  return (
    <>
      <div className="sec">
        <span className="lb">{L("Tingkat kompres", "Compression level")}</span>
        <Segmented
          options={[
            [0, L("Ringan", "Light")],
            [1, L("Sedang", "Medium")],
            [2, L("Kuat", "Strong")],
          ]}
          value={opts.level}
          onChange={(level) => set({ level })}
        />
        <div className="note">
          {L(
            "Ringan: tetap tajam untuk dicetak. Kuat: file paling kecil, untuk dikirim lewat WhatsApp atau unggah formulir.",
            "Light: stays sharp for printing. Strong: smallest file, for WhatsApp or online forms.",
          )}
        </div>
      </div>
      <div className="sec">
        <label className="lb" htmlFor="target">
          {L("Batas ukuran file", "File size limit")}
        </label>
        <select id="target" value={opts.target} onChange={(e) => set({ target: +e.target.value })}>
          {targets.map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <label className="chk">
        <input type="checkbox" checked={opts.gray} onChange={(e) => set({ gray: e.target.checked })} />{" "}
        {L("Hitam putih (lebih kecil)", "Black and white (smaller)")}
      </label>
    </>
  );
}
