// Pesanan cetak foto: penuh atau utuh, dan ukuran untuk semua foto.
import { useState } from "react";
import Segmented from "../../shared/components/Segmented.jsx";
import { L } from "../../shared/i18n.js";
import { FOTO } from "../photo/lib/constants.js";

export default function FotoOrderPanel({ settings, set, updateAll }) {
  const [size, setSize] = useState(settings.defSize);
  return (
    <>
      <Segmented
        className="seg"
        options={[
          ["cover", L("Penuh (dipotong pas)", "Fill (cropped to fit)")],
          ["contain", L("Utuh (tidak dipotong)", "Whole (not cropped)")],
        ]}
        value={settings.fit}
        onChange={(fit) => set({ fit })}
      />
      <label className="fl">
        {L("Ukuran untuk semua foto", "Size for all photos")}
        <span className="line" style={{ margin: 0 }}>
          <select style={{ flex: 1 }} value={size} onChange={(e) => setSize(e.target.value)}>
            {Object.entries(FOTO).map(([k, v]) => (
              <option key={k} value={k}>
                {v[2]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              set({ defSize: size });
              updateAll(() => ({ fs: size }));
            }}
          >
            {L("Terapkan", "Apply")}
          </button>
        </span>
      </label>
      <p className="muted">
        {L(
          "Ukuran dan jumlah tiap foto diatur di daftar foto. Foto horizontal otomatis diputar bila itu menghemat kertas.",
          "Set each photo's size and quantity in the photo list. Landscape photos are rotated automatically when that saves paper.",
        )}
      </p>
    </>
  );
}
