// Bagian atas: logo, nama alat, nama file, tombol Simpan PDF dan Cetak.
import Logo from "../../../shared/components/Logo.jsx";
import { L } from "../../../shared/i18n.js";

export default function ToolHeader({ title, name, setName, suggested, pdfDisabled, pdfBusy, onPdf, onPrint }) {
  return (
    <header className="top">
      <div className="brand">
        <Logo className="logo" />
        <div>
          <h1>{title}</h1>
          <small>Stationery &amp; Photocopy</small>
        </div>
      </div>
      <div className="acts">
        <label className="fn">
          <input
            type="text"
            spellCheck={false}
            autoComplete="off"
            aria-label={L("Nama file", "File name")}
            placeholder={suggested}
            title={L(`Kosongkan untuk memakai: ${suggested}`, `Leave empty to use: ${suggested}`)}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button type="button" disabled={pdfDisabled || pdfBusy} onClick={onPdf}>
          {pdfBusy ? L("Menyiapkan...", "Preparing...") : L("Simpan PDF", "Save PDF")}
        </button>
        <button type="button" className="pri" onClick={onPrint}>
          {L("Cetak", "Print")}
        </button>
      </div>
    </header>
  );
}
