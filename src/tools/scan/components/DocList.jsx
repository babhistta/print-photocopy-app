// Daftar dokumen di kiri (langkah 1): gambar kecil hasil scan, nama, dan tombol pindah/hapus.
import { memo, useEffect, useRef } from "react";
import { L } from "../../../shared/i18n.js";
import { useDebounced } from "../../../shared/hooks.js";
import { preview } from "../lib/process.js";

export default function DocList({ docs, currentId, onSelect, onMove, onDelete, onAdd }) {
  return (
    <aside className="list">
      <div className="items">
        {docs.map((d, i) => (
          <DocItem
            key={d.id}
            doc={d}
            index={i}
            active={d.id === currentId}
            onSelect={onSelect}
            onMove={onMove}
            onDelete={onDelete}
          />
        ))}
      </div>
      <button type="button" className="add" onClick={onAdd}>
        {L("+ Tambah foto", "+ Add photo")}
      </button>
    </aside>
  );
}

// memo: gambar kecil hanya digambar ulang kalau dokumennya berubah.
const DocItem = memo(function DocItem({ doc, index, active, onSelect, onMove, onDelete }) {
  const cvRef = useRef(null);
  const d = useDebounced(doc, 150);

  useEffect(() => {
    const c = cvRef.current;
    const x = c.getContext("2d");
    const pv = preview(d);
    const s = Math.min(142 / pv.width, 96 / pv.height);
    x.fillStyle = "#e5e8ec";
    x.fillRect(0, 0, 150, 104);
    x.imageSmoothingQuality = "high";
    x.drawImage(pv, (150 - pv.width * s) / 2, (104 - pv.height * s) / 2, pv.width * s, pv.height * s);
  }, [d]);

  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn();
  };
  return (
    <div className={active ? "it on" : "it"} onClick={() => onSelect(doc.id)}>
      <canvas ref={cvRef} width="150" height="104" />
      <div className="nm">
        {index + 1}. {doc.name}
      </div>
      <div className="ac">
        <button type="button" title={L("Pindah ke atas", "Move up")} onClick={stop(() => onMove(index, -1))}>
          ▲
        </button>
        <button type="button" title={L("Pindah ke bawah", "Move down")} onClick={stop(() => onMove(index, 1))}>
          ▼
        </button>
        <button type="button" className="no" title={L("Hapus", "Delete")} onClick={stop(() => onDelete(doc.id))}>
          ✕
        </button>
      </div>
    </div>
  );
});
