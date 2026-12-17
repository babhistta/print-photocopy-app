// Bagian "1. Foto": tempat memasukkan foto dan daftar foto yang sudah dimasukkan.
import { L } from "../../../shared/i18n.js";

/** renderControls(foto) = isian khusus alat di tiap baris (jumlah, ukuran, tulisan, ...). */
export default function PhotoList({ photos, active, onSelect, onDelete, onAdd, dragging, renderControls }) {
  return (
    <section>
      <h2>{L("1. Foto", "1. Photos")}</h2>
      <label className={"drop" + (dragging ? " on" : "")}>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            onAdd([...e.target.files]);
            e.target.value = "";
          }}
        />
        <span>{L("Klik atau seret foto ke sini, bisa banyak sekaligus", "Click or drag photos here, several at once")}</span>
      </label>
      <div className="phs">
        {photos.length === 0 && <p className="empty">{L("Belum ada foto.", "No photos yet.")}</p>}
        {photos.map((p, i) => (
          <div key={p.id} className={"ph" + (p.id === active ? " on" : "")}>
            <button
              type="button"
              className="thb"
              aria-label={L(`Pilih foto ${i + 1}`, `Select photo ${i + 1}`)}
              onClick={() => onSelect(p.id)}
            >
              <img src={p.url} alt="" />
              <b>{i + 1}</b>
            </button>
            <div className="pc">{renderControls(p)}</div>
            <button
              type="button"
              className="x"
              aria-label={L(`Hapus foto ${i + 1}`, `Delete photo ${i + 1}`)}
              onClick={() => onDelete(p.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
