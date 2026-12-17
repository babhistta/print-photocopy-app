// Nama file otomatis, misalnya "Pas Foto 3x4 isi 6 dan 2x3 isi 4 kertas 4R".
import { EN } from "../../../shared/i18n.js";

/** items = daftar foto yang dicetak, title = nama alat, paper = kode kertas, sheets = jumlah lembar. */
export function describe(items, title, paper, sheets) {
  const count = {};
  for (const it of items) {
    const k = it.k.replace(/×/g, "x").replace(/ cm$/, "");
    count[k] = (count[k] || 0) + 1;
  }
  const parts = Object.entries(count).map(([k, v]) => (EN ? `${k} x${v}` : `${k} isi ${v}`));
  const and = EN ? " and " : " dan ";
  const list =
    parts.length > 3
      ? parts.slice(0, 3).join(", ") + (EN ? " and more" : " dan lainnya")
      : parts.length > 1
        ? parts.slice(0, -1).join(", ") + and + parts[parts.length - 1]
        : parts.join("");
  return `${title} ${list} ${EN ? "paper" : "kertas"} ${paper}${sheets > 1 ? ` ${sheets} ${EN ? "sheets" : "lembar"}` : ""}`
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}
