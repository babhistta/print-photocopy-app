// Panel kanan langkah 1: nama, jenis dokumen, tampilan hasil, kecerahan/kontras.
import Segmented from "../../../shared/components/Segmented.jsx";
import { L } from "../../../shared/i18n.js";
import { DOC_TYPES, FILTERS, FILTER_NOTES } from "../lib/constants.js";
import { defaultFilter } from "../lib/documents.js";

export default function DocSettings({ doc, onChange, onApplyAll, onDelete }) {
  if (!doc) return <aside className="side" style={{ visibility: "hidden" }} />;

  return (
    <aside className="side">
      <div className="sec">
        <label htmlFor="dName">{L("Nama", "Name")}</label>
        <input type="text" id="dName" value={doc.name} onChange={(e) => onChange({ name: e.target.value })} />
      </div>

      <div className="sec">
        <span className="lb">{L("Jenis dokumen", "Document type")}</span>
        <Segmented
          options={DOC_TYPES}
          value={doc.type}
          // Kalau tampilan belum dipilih sendiri, tampilan ikut jenis dokumen (kartu = Cerah).
          onChange={(type) => onChange(doc.filterSet ? { type } : { type, filter: defaultFilter(type) })}
        />
        <div className="note">
          {L(
            <>
              Ukuran ini dipakai saat dicetak. KTP, SIM, NPWP, kartu ATM dan kartu pelajar pakai <b>KTP / Kartu</b> (85,6 × 54
              mm).
            </>,
            <>
              This size is used when printing. ID cards, driving licences, tax cards, ATM cards and student cards use{" "}
              <b>ID / Card</b> (85.6 × 54 mm).
            </>,
          )}
        </div>
      </div>

      <div className="sec">
        <span className="lb">{L("Tampilan hasil", "Result look")}</span>
        <Segmented options={FILTERS} value={doc.filter} onChange={(filter) => onChange({ filter, filterSet: true })} />
        <div className="note">{FILTER_NOTES[doc.filter]}</div>
      </div>

      <div className="sec">
        <span className="lb">{L("Penyesuaian", "Adjustments")}</span>
        <Slider label={L("Kecerahan", "Brightness")} value={doc.b} onChange={(b) => onChange({ b })} />
        <Slider label={L("Kontras", "Contrast")} value={doc.c} onChange={(c) => onChange({ c })} />
        <label className="chk">
          <input
            type="checkbox"
            checked={doc.sh}
            disabled={doc.filter === "bw"}
            onChange={(e) => onChange({ sh: e.target.checked })}
          />{" "}
          {L("Pertajam tulisan", "Sharpen text")}
        </label>
      </div>

      <div className="sec">
        <button type="button" className="wide" onClick={onApplyAll}>
          {L("Terapkan tampilan ini ke semua dokumen", "Apply this look to all documents")}
        </button>
        <button type="button" className="wide danger" onClick={onDelete}>
          {L("Hapus dokumen ini", "Delete this document")}
        </button>
      </div>
    </aside>
  );
}

/** Slider -50 sampai 50. Klik dua kali untuk kembali ke 0. */
function Slider({ label, value, onChange }) {
  return (
    <div className="rng">
      <span>{label}</span>
      <input
        type="range"
        min="-50"
        max="50"
        value={value}
        title={L("Klik dua kali untuk kembali ke 0", "Double-click to reset to 0")}
        onChange={(e) => onChange(+e.target.value)}
        onDoubleClick={() => onChange(0)}
      />
      <output>{value}</output>
    </div>
  );
}
