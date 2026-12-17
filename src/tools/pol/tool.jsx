// Polaroid: foto dengan bingkai seperti Instax/Polaroid, bisa diberi tulisan tangan di bawahnya.
import { L } from "../../shared/i18n.js";
import { POL } from "../photo/lib/constants.js";
import { repeat } from "../photo/lib/layout.js";
import PolOrderPanel from "./PolOrderPanel.jsx";
import PolPhotoControls from "./PolPhotoControls.jsx";

export const polTool = {
  mode: "pol",
  title: "Polaroid",
  orderTitle: L("Pesanan polaroid", "Polaroid order"),
  paperDefaults: { paper: "A4", or: "a", mg: 3, gp: 0 },
  // pol = jenis, frame = warna bingkai, capOn = tulisan tangan di bawah foto
  settingsDefaults: { pol: "mini", frame: "#ffffff", capOn: true },
  faceGuide: false,
  background: false,
  allowRotate: false,
  center: false, // susunan mulai dari kiri atas kertas, tidak di tengah
  initialOrder: null,

  newPhoto: () => ({ pq: 1, cap: "" }),
  fit: () => "cover",

  items: ({ photos, settings }) => {
    const t = POL[settings.pol] || POL.mini;
    return photos.flatMap((p) => repeat(p.pq, { w: t.w, h: t.h, pid: p.id, k: t.n }));
  },
  /** Kotak di editor = jendela foto di dalam bingkai */
  editorSize: (p, { settings }) => {
    const t = POL[settings.pol] || POL.mini;
    return [t.iw, t.ih];
  },

  OrderPanel: PolOrderPanel,
  PhotoControls: PolPhotoControls,
  tips: null,
};
