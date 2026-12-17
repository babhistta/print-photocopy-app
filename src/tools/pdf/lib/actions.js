// Tombol utama di panel kanan: pisah, kompres, PDF ke JPG, atau simpan PDF (alat lainnya).
// Tiap fungsi mengembalikan { text, ok } untuk ditampilkan di bawah tombol.
import { L, fileSize, plural } from "../../../shared/i18n.js";
import { canvasToBlob, canvasToBytes, saveBlob, wait } from "../../../shared/lib/files.js";
import { PDFDocument, buildPdf, rasterize, toGray } from "./buildPdf.js";
import { PAGE_WORD } from "./fileName.js";

const pdfBlob = (bytes) => new Blob([bytes], { type: "application/pdf" });

/** "1-3, 5" jadi [[1,3],[5,5]]. n = jumlah halaman. */
export function parseRanges(txt, n) {
  const out = [];
  for (const part of String(txt).split(/[,;]+/)) {
    if (!part.trim()) continue;
    const m = part.trim().match(/^(\d+)\s*(?:-\s*(\d+))?$/);
    if (!m) throw new Error(L(`"${part.trim()}" bukan rentang yang benar`, `"${part.trim()}" is not a valid range`));
    let a = +m[1];
    let b = m[2] ? +m[2] : a;
    if (a > b) [a, b] = [b, a];
    if (a < 1 || b > n)
      throw new Error(
        L(`Rentang ${a}-${b} di luar jumlah halaman (1-${n})`, `Range ${a}-${b} is outside the page count (1-${n})`),
      );
    out.push([a, b]);
  }
  if (!out.length) throw new Error(L("Isi rentang halaman, contoh: 1-3, 5", "Enter page ranges, for example: 1-3, 5"));
  return out;
}

/**
 * Menjalankan alat yang sedang dipilih.
 * ctx = { pages, settings, name, fileOf, busy(teks) }
 */
export async function runTool(ctx) {
  const { pages, settings: S, name, busy } = ctx;
  const opts = { fileOf: ctx.fileOf, imgOpts: S.img };
  const progress = (k, n) => busy(L(`Menyusun halaman ${k + 1} dari ${n}...`, `Preparing page ${k + 1} of ${n}...`));

  switch (S.tool) {
    case "split": {
      let groups;
      if (S.split.mode === "each") {
        groups = pages.map((p, i) => [[p], `${name}-${PAGE_WORD}-${i + 1}`]);
      } else if (S.split.mode === "sel") {
        const sel = pages.filter((p) => p.sel);
        if (!sel.length)
          throw new Error(
            L(
              "Belum ada halaman yang dipilih. Centang halaman di pojok kiri atas kartu.",
              "No pages selected yet. Tick the box in the top-left corner of a page card.",
            ),
          );
        groups = [[sel, `${name}-${L("pilihan", "selected")}`]];
      } else {
        groups = parseRanges(S.split.ranges, pages.length).map(([a, b]) => [
          pages.slice(a - 1, b),
          `${name}-${a === b ? a : a + "-" + b}`,
        ]);
      }
      for (const [i, [list, fileName]] of groups.entries()) {
        busy(L(`Membuat file ${i + 1} dari ${groups.length}...`, `Creating file ${i + 1} of ${groups.length}...`));
        saveBlob(pdfBlob(await buildPdf(list, opts)), fileName + ".pdf");
        await wait(160);
      }
      return {
        text: L(`${groups.length} file PDF dibuat.`, `${groups.length} PDF ${plural(groups.length, "file", "files")} created.`),
        ok: true,
      };
    }

    case "compress": {
      busy(L("Menyusun PDF...", "Preparing PDF..."));
      const orig = await buildPdf(pages, { ...opts, progress });
      // [dpi, mutu JPG], dari yang paling tajam. Kalau ada batas ukuran, turun terus sampai muat.
      const LEVELS = [
        [150, 0.72],
        [120, 0.62],
        [96, 0.5],
        [80, 0.42],
        [66, 0.36],
        [54, 0.3],
      ];
      const limit = (+S.compress.target || 0) * 1024;
      let best = null;
      for (let i = Math.min(S.compress.level, 2); i < LEVELS.length; i++) {
        const [dpi, q] = LEVELS[i];
        const out = await PDFDocument.create();
        await rasterize(orig, dpi, async (c, vp, k, n) => {
          busy(L(`Mengompres halaman ${k} dari ${n}...`, `Compressing page ${k} of ${n}...`));
          if (S.compress.gray) toGray(c);
          const jpg = await out.embedJpg(await canvasToBytes(c, "image/jpeg", q));
          out.addPage([vp.width, vp.height]).drawImage(jpg, { x: 0, y: 0, width: vp.width, height: vp.height });
        });
        best = await out.save({ useObjectStreams: true });
        if (!limit || best.length <= limit) break;
      }
      if (best.length >= orig.length && !limit) {
        saveBlob(pdfBlob(orig), name + ".pdf");
        return {
          text: L(
            `PDF ini sudah kecil (${fileSize(orig.length)}). Hasil kompres tidak lebih kecil, jadi yang disimpan PDF tanpa kompres.`,
            `This PDF is already small (${fileSize(orig.length)}). Compressing did not make it smaller, so the uncompressed PDF was saved.`,
          ),
          ok: true,
        };
      }
      saveBlob(pdfBlob(best), name + ".pdf");
      const pct = Math.round((1 - best.length / orig.length) * 100);
      const missed = limit && best.length > limit;
      return {
        text:
          `${fileSize(orig.length)} → ${fileSize(best.length)}` +
          (pct > 0 ? L(` (${pct}% lebih kecil).`, ` (${pct}% smaller).`) : ".") +
          (missed
            ? L(
                " Batas ukuran tidak tercapai; ini ukuran sekecil mungkin.",
                " The size limit could not be reached; this is as small as it gets.",
              )
            : ""),
        ok: !missed,
      };
    }

    case "toimg": {
      const list = S.toimg.sel ? pages.filter((p) => p.sel) : pages;
      if (!list.length) throw new Error(L("Belum ada halaman yang dipilih.", "No pages selected yet."));
      busy(L("Menyusun halaman...", "Preparing pages..."));
      const bytes = await buildPdf(list, opts);
      let count = 0;
      await rasterize(bytes, S.toimg.dpi, async (c, vp, k, n) => {
        busy(L(`Membuat JPG ${k} dari ${n}...`, `Creating JPG ${k} of ${n}...`));
        saveBlob(await canvasToBlob(c, "image/jpeg", 0.9), n > 1 ? `${name}-${PAGE_WORD}-${k}.jpg` : `${name}.jpg`);
        count++;
        await wait(160);
      });
      return { text: L(`${count} file JPG dibuat.`, `${count} JPG ${plural(count, "file", "files")} created.`), ok: true };
    }

    default: {
      // Gabung, atur halaman, gambar ke PDF, nomor halaman, tanda air, teks & tanda tangan
      if (S.tool === "wm" && !S.wm.text.trim()) throw new Error(L("Isi dulu teks tanda air.", "Enter the watermark text first."));
      busy(L("Menyusun PDF...", "Preparing PDF..."));
      const bytes = await buildPdf(pages, {
        ...opts,
        num: S.tool === "num" ? S.num : null,
        wm: S.tool === "wm" ? S.wm : null,
        progress,
      });
      saveBlob(pdfBlob(bytes), name + ".pdf");
      return {
        text: L(
          `PDF ${pages.length} halaman disimpan (${fileSize(bytes.length)}).`,
          `${pages.length}-page PDF saved (${fileSize(bytes.length)}).`,
        ),
        ok: true,
      };
    }
  }
}
