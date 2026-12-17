// Cetak Foto: tiap foto punya ukuran cetak (2R, 4R, ...) dan jumlah sendiri.
import { L } from "../../shared/i18n.js";
import { FOTO } from "../photo/lib/constants.js";
import { repeat } from "../photo/lib/layout.js";
import FotoOrderPanel from "./FotoOrderPanel.jsx";
import FotoPhotoControls from "./FotoPhotoControls.jsx";

/** [lebar, tinggi] ukuran cetak, mengikuti arah foto (foto mendatar dicetak mendatar). */
function printSize(p) {
  const [a, b] = FOTO[p.fs] || FOTO["4R"];
  const s = Math.min(a, b);
  const l = Math.max(a, b);
  return p.iw > p.ih ? [l, s] : [s, l];
}

export const fotoTool = {
  mode: "foto",
  title: L("Cetak Foto", "Photo Print"),
  orderTitle: L("Pesanan cetak foto", "Photo print order"),
  paperDefaults: { paper: "A4", or: "a", mg: 3, gp: 2 },
  // fit: "cover" = penuh (dipotong pas), "contain" = utuh; defSize = ukuran untuk foto baru
  settingsDefaults: { fit: "cover", defSize: "4R" },
  faceGuide: false,
  background: false,
  allowRotate: true, // foto boleh diputar kalau menghemat kertas
  initialOrder: null,

  newPhoto: (settings) => ({ fs: settings.defSize, fq: 1 }),
  fit: (settings) => settings.fit,

  items: ({ photos }) =>
    photos.flatMap((p) => {
      const [a, b] = FOTO[p.fs] || FOTO["4R"];
      const [w, h] = printSize(p);
      return repeat(p.fq, { w, h, pid: p.id, k: p.fs, flex: a !== b, land: p.iw > p.ih });
    }),
  editorSize: printSize,

  OrderPanel: FotoOrderPanel,
  PhotoControls: FotoPhotoControls,
  tips: null,
};
