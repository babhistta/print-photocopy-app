// Isian di tiap foto: ukuran cetak dan jumlah.
import { L } from "../../shared/i18n.js";
import Qty from "../photo/components/Qty.jsx";
import { FOTO } from "../photo/lib/constants.js";

export default function FotoPhotoControls({ photo, updatePhoto }) {
  return (
    <>
      <select
        aria-label={L("Ukuran cetak", "Print size")}
        value={photo.fs}
        onChange={(e) => updatePhoto(photo.id, { fs: e.target.value })}
      >
        {Object.entries(FOTO).map(([k, v]) => (
          <option key={k} value={k}>
            {v[2]}
          </option>
        ))}
      </select>
      <Qty value={photo.fq} onChange={(fq) => updatePhoto(photo.id, { fq })} />
    </>
  );
}
