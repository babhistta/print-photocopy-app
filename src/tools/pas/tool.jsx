// Pas Foto: foto dipesan per ukuran (3×4, 2×3, ...), dengan pilihan ganti warna latar.
import { L } from "../../shared/i18n.js";
import { repeat } from "../photo/lib/layout.js";
import PasOrderPanel from "./PasOrderPanel.jsx";
import PasPhotoControls from "./PasPhotoControls.jsx";
import { newRow, rowLabel, rowSize } from "./sizes.js";

export const pasTool = {
  mode: "pas",
  title: L("Pas Foto", "ID Photo"),
  orderTitle: L("Pesanan pas foto", "ID photo order"),
  paperDefaults: { paper: "A4", or: "a", mg: 3, gp: 0, bd: 0 },
  settingsDefaults: {},
  faceGuide: true, // garis oval wajah di editor
  background: true, // ganti warna latar
  allowRotate: false,
  center: false, // susunan foto mulai dari kiri atas kertas, tidak di tengah
  // Selalu dibuka dengan nilai awal (kertas A4, jarak antar foto 0), tidak memakai pilihan terakhir
  resetOnOpen: ["paper", "gp"],
  border: true, // pilihan bingkai putih di tepi tiap foto (paper.bd, mm)

  // Pesanan = baris-baris ukuran: { pid (foto), s (ukuran), q (jumlah), w, h (untuk ukuran lain) }
  initialOrder: [],
  onAdded: (rows, added) => [...rows, ...added.map((p) => newRow(p.id))],
  onRemoved: (rows, id) => rows.filter((r) => r.pid !== id),

  newPhoto: () => ({}),
  fit: () => "cover",

  /** Semua lembar foto yang dicetak */
  items: ({ order, photoOf }) =>
    order.flatMap((r) => {
      if (!photoOf(r.pid)) return [];
      const [w, h] = rowSize(r);
      return repeat(r.q, { w, h, pid: r.pid, k: rowLabel(r) });
    }),

  /** Ukuran kotak di editor: ukuran pertama yang memakai foto ini */
  editorSize: (p, { order }) => {
    const r = order.find((r) => r.pid === p.id);
    return r ? rowSize(r) : [30, 40];
  },

  OrderPanel: PasOrderPanel,
  PhotoControls: PasPhotoControls,
  tips: (
    <li>
      {L(
        <>
          <b>Ganti warna latar pas foto:</b> pilih Merah, Biru, atau Putih di bagian Atur foto. Hasil paling rapi kalau foto
          aslinya berlatar polos. Kalau di pinggir rambut masih ada sisa latar lama, geser <b>Batas tepi</b> ke kanan; kalau
          rambut ikut terpotong, geser ke kiri.
        </>,
        <>
          <b>Changing the background colour:</b> choose Red, Blue or White under Adjust photo. It works best when the original
          background is plain. If some of the old background remains around the hair, move <b>Edge</b> to the right; if hair gets
          cut off, move it to the left.
        </>,
      )}
    </li>
  ),
};
