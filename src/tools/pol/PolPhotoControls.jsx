// Isian di tiap foto: jumlah dan tulisan di bawah foto.
import { L } from "../../shared/i18n.js";
import Qty from "../photo/components/Qty.jsx";

export default function PolPhotoControls({ photo, settings, updatePhoto }) {
  return (
    <>
      <Qty value={photo.pq} onChange={(pq) => updatePhoto(photo.id, { pq })} />
      {settings.capOn && (
        <input
          type="text"
          maxLength={32}
          placeholder={L("Tulisan di bawah", "Caption")}
          aria-label={L("Tulisan", "Caption")}
          value={photo.cap}
          onChange={(e) => updatePhoto(photo.id, { cap: e.target.value })}
        />
      )}
    </>
  );
}
