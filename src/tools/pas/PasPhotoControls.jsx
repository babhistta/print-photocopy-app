// Isian di tiap foto pada daftar foto: berapa ukuran yang dipesan, dan tombol "+ Pesan".
import { L } from "../../shared/i18n.js";
import { newRow } from "./sizes.js";

export default function PasPhotoControls({ photo, order, setOrder, setActiveId }) {
  const n = order.filter((r) => r.pid === photo.id).length;
  return (
    <>
      <span>
        {n ? L(`Dipakai di ${n} ukuran`, `Used in ${n} ${n === 1 ? "size" : "sizes"}`) : L("Belum dipesan", "Not ordered yet")}
      </span>
      <button
        type="button"
        className="sm"
        onClick={() => {
          setOrder((rows) => [...rows, newRow(photo.id)]);
          setActiveId(photo.id);
        }}
      >
        {L("+ Pesan", "+ Order")}
      </button>
    </>
  );
}
