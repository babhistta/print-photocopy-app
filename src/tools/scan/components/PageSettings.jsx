// Panel kanan langkah 2: ukuran halaman, resolusi, batas ukuran file, tanda air, nama file.
import Segmented from "../../../shared/components/Segmented.jsx";
import { L, plural } from "../../../shared/i18n.js";
import { DPIS, LIMITS, PAPERS } from "../lib/constants.js";

export default function PageSettings({ settings, set, pageCount, disabled, onPdf, onJpg, onPrint }) {
  return (
    <aside className="side">
      <div className="sec">
        <span className="lb">{L("Ukuran halaman", "Page size")}</span>
        <Segmented options={PAPERS} value={settings.paper} onChange={(paper) => set({ paper })} />
        <div className="note">
          {L(
            <>
              Di A4/F4, kartu dicetak ukuran asli dan disusun berurutan, jadi KTP depan dan belakang masuk satu lembar seperti
              fotokopi KTP. Pilih <b>Sesuai dokumen</b> kalau butuh file KTP saja untuk diunggah.
            </>,
            <>
              On A4/F4, cards are printed at actual size and placed one after another, so the front and back of an ID card fit on
              one sheet, like an ID photocopy. Choose <b>Fit to document</b> if you only need the ID card file for uploading.
            </>,
          )}
        </div>
      </div>

      <div className="sec">
        <span className="lb">{L("Resolusi", "Resolution")}</span>
        <Segmented options={DPIS} value={settings.dpi} onChange={(dpi) => set({ dpi })} />
        <div className="note">
          {L(
            "150 dpi cukup untuk WhatsApp dan unggah online. 300 dpi untuk cetak.",
            "150 dpi is enough for WhatsApp and online uploads. 300 dpi for printing.",
          )}
        </div>
      </div>

      <div className="sec">
        <span className="lb">{L("Batas ukuran file", "File size limit")}</span>
        <Segmented options={LIMITS} value={settings.limit} onChange={(limit) => set({ limit })} />
        <div className="note">
          {L(
            "Untuk formulir online yang membatasi ukuran file, misalnya maksimal 200 KB. Untuk JPG, batas berlaku per file.",
            "For online forms that limit file size, for example 200 KB at most. For JPG, the limit applies per file.",
          )}
        </div>
      </div>

      <div className="sec">
        <label htmlFor="sWm">{L("Tanda air (opsional)", "Watermark (optional)")}</label>
        <input
          type="text"
          id="sWm"
          value={settings.wm}
          placeholder={L("Contoh: Hanya untuk pendaftaran BPJS", "Example: For BPJS registration only")}
          onChange={(e) => set({ wm: e.target.value })}
        />
        <div className="note">
          {L(
            "Teks tipis miring di atas dokumen, supaya salinan KTP tidak disalahgunakan.",
            "Faint slanted text over the document, so ID card copies are not misused.",
          )}
        </div>
      </div>

      <div className="sec">
        <label htmlFor="sName">{L("Nama file", "File name")}</label>
        <input
          type="text"
          id="sName"
          value={settings.fname}
          spellCheck="false"
          onChange={(e) => set({ fname: e.target.value })}
        />
      </div>

      <div className="sec">
        <div className="note">
          {pageCount > 0 && L(`Hasil: ${pageCount} halaman.`, `Result: ${pageCount} ${plural(pageCount, "page", "pages")}.`)}
        </div>
        <button type="button" className="pri wide" disabled={disabled} onClick={onPdf}>
          {L("Simpan PDF", "Save PDF")}
        </button>
        <button type="button" className="wide" disabled={disabled} onClick={onJpg}>
          {L("Simpan JPG", "Save JPG")}
        </button>
        <button type="button" className="wide" disabled={disabled} onClick={onPrint}>
          {L("Cetak", "Print")}
        </button>
        <div className="note" style={{ marginTop: 8 }}>
          {L(
            <>
              Saat mencetak, pilih <b>Skala 100%</b> (atau Actual size) dan <b>Margin: Tidak ada</b> supaya ukuran KTP tetap asli.
            </>,
            <>
              When printing, choose <b>Scale 100%</b> (or Actual size) and <b>Margins: None</b> so the ID card stays at actual
              size.
            </>,
          )}
        </div>
      </div>
    </aside>
  );
}
