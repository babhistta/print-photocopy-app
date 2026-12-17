// Satu kartu halaman: gambar mini, nomor, file asal, dan tombol putar/edit/hapus.
import { memo, useEffect, useRef } from "react";
import { L } from "../../../shared/i18n.js";
import { drawOverlays } from "../lib/overlays.js";
import { displaySize } from "../lib/pageSize.js";
import { getThumb, thumbKey } from "../lib/thumbs.js";

function PageCard({ page: p, index, total, file, imgOpts, num, wm, tool, drop, dragging, onSelect, onRotate, onDelete, onEdit }) {
  const box = useRef(null);
  const canvas = useRef(null);
  const key = thumbKey(p, imgOpts);

  // Gambar mini + pratinjau nomor/tanda air/teks di atasnya
  useEffect(() => {
    let live = true;
    getThumb(p, file, imgOpts).then(
      (base) => {
        if (!live || !box.current) return;
        let c = canvas.current;
        if (!c) {
          c = canvas.current = document.createElement("canvas");
          box.current.replaceChildren(c);
        }
        c.width = base.width;
        c.height = base.height;
        const x = c.getContext("2d");
        x.drawImage(base, 0, 0);
        const [W, H] = displaySize(p, imgOpts);
        drawOverlays(x, p, c.width / W, W, H, { index, total, num, wm });
      },
      () => {},
    );
    return () => {
      live = false;
    };
    // key mewakili p, file dan imgOpts untuk gambar dasarnya
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, p.ann, index, total, num, wm]);

  const cls = ["pg", p.sel && "sel", dragging && "drag", drop === "L" && "dropL", drop === "R" && "dropR"]
    .filter(Boolean)
    .join(" ");
  const fromFile = p.kind === "pdf" ? `${file.name} · ${L("hlm", "p.")} ${p.idx + 1}` : file.name;

  return (
    <div className={cls} data-id={p.id} draggable>
      <input
        type="checkbox"
        className="ck"
        checked={p.sel}
        aria-label={L(`Pilih halaman ${index + 1}`, `Select page ${index + 1}`)}
        onChange={(e) => onSelect(p.id, e.target.checked)}
      />
      {p.ann.length > 0 && <span className="ed">{L("diedit", "edited")}</span>}
      <div className="th" onClick={tool === "edit" ? () => onEdit(p.id) : undefined}>
        {/* Kanvas gambar mini dipasang di sini setelah selesai digambar; sebelumnya tampil kotak abu-abu */}
        <div ref={box} className="thb" />
      </div>
      <div className="pf">
        <span className="no">{index + 1}</span>
        <i style={{ background: file.color }} />
        <span className="src" title={file.name}>
          {fromFile}
        </span>
      </div>
      <div className="pa">
        <button type="button" title={L("Putar kiri", "Rotate left")} onClick={() => onRotate(p.id, -90)}>
          ⟲
        </button>
        <button type="button" title={L("Putar kanan", "Rotate right")} onClick={() => onRotate(p.id, 90)}>
          ⟳
        </button>
        {tool === "edit" && (
          <button type="button" title={L("Tambah teks / tanda tangan", "Add text / signature")} onClick={() => onEdit(p.id)}>
            ✎ Edit
          </button>
        )}
        <button type="button" className="del" title={L("Hapus halaman", "Delete page")} onClick={() => onDelete(p.id)}>
          ✕
        </button>
      </div>
    </div>
  );
}

export default memo(PageCard);
