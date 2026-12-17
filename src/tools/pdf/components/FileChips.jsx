// Deretan file yang sudah dimasukkan, di atas kartu halaman. Bisa diurutkan dan dibuang.
import { L, fileSize } from "../../../shared/i18n.js";

export default function FileChips({ files, pages, onMove, onRemove }) {
  if (!files.length) return null;
  return (
    <div className="files">
      {files.map((f, i) => {
        const n = pages.filter((p) => p.fid === f.id).length;
        return (
          <div key={f.id} className="fc" title={f.name}>
            <i style={{ background: f.color }} />
            <span>{f.name}</span>
            <em>
              {n} {L("hlm", n === 1 ? "pg" : "pgs")} · {fileSize(f.size)}
              {f.locked ? L(" · terkunci", " · locked") : ""}
            </em>
            <button type="button" title={L("Pindah ke depan", "Move forward")} disabled={i === 0} onClick={() => onMove(i, -1)}>
              ◀
            </button>
            <button
              type="button"
              title={L("Pindah ke belakang", "Move back")}
              disabled={i === files.length - 1}
              onClick={() => onMove(i, 1)}
            >
              ▶
            </button>
            <button type="button" title={L("Buang file ini", "Remove this file")} onClick={() => onRemove(f.id)}>
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}
