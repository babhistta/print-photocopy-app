// Jumlah dengan tombol − dan +.
import { L } from "../../../shared/i18n.js";

export default function Qty({ value, onChange }) {
  const set = (v) => onChange(Math.max(0, Math.min(500, Math.floor(+v || 0))));
  return (
    <div className="qty">
      <button type="button" aria-label={L("Kurangi", "Decrease")} onClick={() => set(value - 1)}>
        −
      </button>
      <input
        type="number"
        min="0"
        max="500"
        value={value}
        aria-label={L("Jumlah", "Quantity")}
        onChange={(e) => set(e.target.value)}
      />
      <button type="button" aria-label={L("Tambah", "Increase")} onClick={() => set(value + 1)}>
        +
      </button>
    </div>
  );
}
