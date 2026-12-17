// Baris di atas kartu halaman: jumlah halaman dan tombol untuk halaman yang dipilih.
import { L, plural } from "../../../shared/i18n.js";

export default function PageBar({ count, selected, tool, onAction }) {
  if (!count) return null;
  return (
    <div className="bar">
      <span>
        <b>{count}</b> {L("halaman", plural(count, "page", "pages"))}
        {selected > 0 && (
          <>
            {" · "}
            <b>{selected}</b> {L("dipilih", "selected")}
          </>
        )}
      </span>
      <button type="button" onClick={() => onAction("selectAll")}>
        {L("Pilih semua", "Select all")}
      </button>
      {selected > 0 && (
        <>
          <button type="button" onClick={() => onAction("selectNone")}>
            {L("Batal pilih", "Clear selection")}
          </button>
          <button type="button" onClick={() => onAction("deleteSelected")}>
            {L("Hapus yang dipilih", "Delete selected")}
          </button>
          <button type="button" onClick={() => onAction("rotateSelected")}>
            {L("Putar yang dipilih ⟳", "Rotate selected ⟳")}
          </button>
        </>
      )}
      {tool === "organize" && (
        <>
          <button type="button" onClick={() => onAction("reverse")}>
            {L("Balik urutan", "Reverse order")}
          </button>
          <button type="button" onClick={() => onAction("blank")}>
            {L("+ Halaman kosong A4", "+ Blank A4 page")}
          </button>
        </>
      )}
    </div>
  );
}
