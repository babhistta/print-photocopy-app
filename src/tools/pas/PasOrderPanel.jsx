// Pesanan pas foto: isi cepat, lalu baris-baris ukuran (ukuran, jumlah, foto yang dipakai).
import { L } from "../../shared/i18n.js";
import Qty from "../photo/components/Qty.jsx";
import { PAS, PRESETS } from "../photo/lib/constants.js";
import { newRow } from "./sizes.js";

export default function PasOrderPanel({ photos, order: rows, setOrder, activeId, layoutFor }) {
  const targetId = activeId || photos[0]?.id;
  const setRow = (i, patch) => setOrder((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  /** "Penuhi lembar": tambah jumlah selama jumlah lembar kertas tidak bertambah. */
  function fill(i) {
    const base = layoutFor(rows);
    const target = base ? Math.max(1, base.pages.length) : 1;
    let q = +rows[i].q || 0;
    while (q < 500) {
      const trial = rows.map((r, j) => (j === i ? { ...r, q: q + 1 } : r));
      const l = layoutFor(trial);
      if (!l || l.pages.length > target) break;
      q++;
    }
    setRow(i, { q });
  }

  return (
    <>
      <p className="muted">
        {L("Isi cepat untuk foto ", "Quick fill for photo ")}
        {Math.max(1, photos.findIndex((p) => p.id === activeId) + 1)}:
      </p>
      <div className="chips">
        {PRESETS.map(([label, list]) => (
          <button
            key={label}
            type="button"
            onClick={() =>
              targetId &&
              setOrder((rs) => rs.filter((r) => r.pid !== targetId).concat(list.map(([s, q]) => newRow(targetId, s, q))))
            }
          >
            {label}
          </button>
        ))}
      </div>
      <div>
        {rows.map((r, i) => (
          <div key={i} className="row">
            <select
              aria-label={L("Ukuran pas foto", "ID photo size")}
              value={r.s}
              onChange={(e) => {
                const s = e.target.value;
                setRow(i, s === "custom" ? { s } : { s, w: PAS[s][0], h: PAS[s][1] });
              }}
            >
              {Object.entries(PAS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v[2]}
                </option>
              ))}
            </select>
            <Qty value={r.q} onChange={(q) => setRow(i, { q })} />
            {r.s === "custom" && (
              <span className="cus">
                {L("Lebar", "Width")}{" "}
                <input
                  type="number"
                  min="5"
                  step="0.5"
                  value={r.w}
                  aria-label={L("Lebar mm", "Width mm")}
                  onChange={(e) => setRow(i, { w: +e.target.value })}
                />{" "}
                {L("Tinggi", "Height")}{" "}
                <input
                  type="number"
                  min="5"
                  step="0.5"
                  value={r.h}
                  aria-label={L("Tinggi mm", "Height mm")}
                  onChange={(e) => setRow(i, { h: +e.target.value })}
                />{" "}
                mm
              </span>
            )}
            <div className="rb">
              {photos.length > 1 && (
                <select aria-label={L("Foto", "Photo")} value={r.pid} onChange={(e) => setRow(i, { pid: e.target.value })}>
                  {photos.map((p, j) => (
                    <option key={p.id} value={p.id}>
                      {L("Foto", "Photo")} {j + 1}
                    </option>
                  ))}
                </select>
              )}
              <button type="button" onClick={() => fill(i)}>
                {L("Penuhi lembar", "Fill the sheet")}
              </button>
              <button type="button" onClick={() => setOrder((rs) => rs.filter((_, j) => j !== i))}>
                {L("Hapus", "Delete")}
              </button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" className="add" onClick={() => targetId && setOrder((rs) => [...rs, newRow(targetId)])}>
        {L("+ Tambah ukuran", "+ Add size")}
      </button>
    </>
  );
}
