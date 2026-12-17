// Scan Dokumen: foto dokumen/KTP dari HP jadi hasil scan (PDF/JPG).
//
// Langkah 1 (Atur dokumen): sudut dokumen dicari otomatis dan bisa digeser, lalu dipilih tampilannya.
// Langkah 2 (Halaman & simpan): dokumen disusun ke kertas, lalu disimpan atau dicetak.
import { useMemo, useRef, useState } from "react";
import { BusyOverlay, DropOverlay } from "../../shared/components/Overlays.jsx";
import { usePrintPages } from "../../shared/components/PrintPages.jsx";
import { useDebounced, useFileDrop, useHasWork, usePasteFiles, useStoredState } from "../../shared/hooks.js";
import { L, fileSize, keyLabel, plural } from "../../shared/i18n.js";
import { canvasToBlob, isImageFile, loadImage, nextFrame, safeName, saveBlob, wait } from "../../shared/lib/files.js";
import { jpegPdf } from "../../shared/lib/jpegPdf.js";
import CornerEditor from "./components/CornerEditor.jsx";
import DocList from "./components/DocList.jsx";
import DocSettings from "./components/DocSettings.jsx";
import PageSettings from "./components/PageSettings.jsx";
import PagesView from "./components/PagesView.jsx";
import ResultPreview from "./components/ResultPreview.jsx";
import { DEFAULT_SETTINGS } from "./lib/constants.js";
import { detect } from "./lib/detect.js";
import { makeDoc } from "./lib/documents.js";
import { encodePages } from "./lib/encode.js";
import { fullQuad } from "./lib/geometry.js";
import { layoutPages, renderPage } from "./lib/pages.js";

export default function ScanApp() {
  const [docs, setDocs] = useState([]);
  const [currentId, setCurrentId] = useState(null);
  const [tab, setTab] = useState("edit");
  const [busy, setBusy] = useState("");
  const [settings, setSettings] = useStoredState("scanBernice", DEFAULT_SETTINGS);
  const [printArea, print] = usePrintPages();
  const fileInput = useRef(null);

  const current = docs.find((d) => d.id === currentId) || null;
  const set = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const updateDoc = (id, patch) => setDocs((ds) => ds.map((d) => (d.id === id ? { ...d, ...patch } : d)));

  useHasWork(docs.length > 0);

  /* ---------- memasukkan foto ---------- */
  async function addFiles(files) {
    files = files.filter(isImageFile);
    if (!files.length) return;
    setTab("edit");
    setBusy(L("Membaca foto...", "Reading photos..."));
    await nextFrame();
    const added = [];
    for (const f of files) {
      try {
        added.push(makeDoc(await loadImage(f), f.name || "foto"));
      } catch {
        alert(
          L(
            `Foto "${f.name || ""}" tidak bisa dibuka. Format HEIC dari iPhone belum didukung, minta dikirim ulang sebagai JPG.`,
            `Photo "${f.name || ""}" could not be opened. HEIC photos from iPhone are not supported yet; ask for it to be sent again as JPG.`,
          ),
        );
      }
      await nextFrame();
    }
    setBusy("");
    if (added.length) {
      setDocs((ds) => [...ds, ...added]);
      setCurrentId(added[added.length - 1].id);
    }
  }
  const dragging = useFileDrop(addFiles);
  usePasteFiles(addFiles, isImageFile);

  /* ---------- daftar dokumen ---------- */
  function moveDoc(i, k) {
    const j = i + k;
    if (j < 0 || j >= docs.length) return;
    const next = docs.slice();
    [next[i], next[j]] = [next[j], next[i]];
    setDocs(next);
  }
  function deleteDoc(id) {
    const i = docs.findIndex((d) => d.id === id);
    const next = docs.filter((d) => d.id !== id);
    setDocs(next);
    if (currentId === id) setCurrentId(next[Math.min(i, next.length - 1)]?.id ?? null);
  }
  function applyLookToAll() {
    const { filter, b, c, sh } = current;
    setDocs((ds) => ds.map((d) => ({ ...d, filter, filterSet: true, b, c, sh })));
  }

  /* ---------- halaman, simpan, cetak ---------- */
  const watermark = useDebounced(settings.wm, 200);
  const pages = useMemo(() => layoutPages(docs, settings.paper), [docs, settings.paper]);
  const fileName = () => safeName(settings.fname || "scan") || "scan";

  async function renderAll(dpi) {
    const canvases = [];
    for (const pg of pages) {
      canvases.push(renderPage(pg, dpi, true, settings.wm));
      await nextFrame();
    }
    return canvases;
  }
  const tooBigAlert = () =>
    alert(
      L(
        "Ukuran file tidak bisa dibuat sekecil batas yang dipilih. File disimpan dengan ukuran sekecil mungkin.",
        "The file cannot be made as small as the selected limit. It was saved as small as possible.",
      ),
    );
  const flash = async (text, ms) => {
    setBusy(text);
    await wait(ms);
    setBusy("");
  };

  async function savePdf() {
    if (!docs.length) return;
    setBusy(L("Membuat PDF...", "Creating PDF..."));
    await nextFrame();
    try {
      const { list, tooBig } = await encodePages(await renderAll(settings.dpi), settings.limit, false);
      if (tooBig) tooBigAlert();
      const jpgs = [];
      for (const [i, o] of list.entries()) {
        jpgs.push({ w: pages[i].w, h: pages[i].h, pw: o.w, ph: o.h, jpg: new Uint8Array(await o.b.arrayBuffer()) });
      }
      const pdf = jpegPdf(jpgs);
      saveBlob(pdf, fileName() + ".pdf");
      const n = pages.length;
      await flash(
        L(
          `PDF tersimpan (${fileSize(pdf.size)}, ${n} halaman)`,
          `PDF saved (${fileSize(pdf.size)}, ${n} ${plural(n, "page", "pages")})`,
        ),
        1400,
      );
    } catch (e) {
      setBusy("");
      alert(L("Gagal membuat PDF: ", "Could not create the PDF: ") + e.message);
    }
  }

  async function saveJpg() {
    if (!docs.length) return;
    setBusy(L("Membuat JPG...", "Creating JPG..."));
    await nextFrame();
    try {
      const { list, tooBig } = await encodePages(await renderAll(settings.dpi), settings.limit, true);
      if (tooBig) tooBigAlert();
      const n = list.length;
      for (let i = 0; i < n; i++) {
        saveBlob(list[i].b, fileName() + (n > 1 ? "-" + (i + 1) : "") + ".jpg");
        await wait(250);
      }
      const sizes = list.map((o) => fileSize(o.b.size)).join(", ");
      await flash(L(`${n} file JPG tersimpan (${sizes})`, `${n} JPG ${plural(n, "file", "files")} saved (${sizes})`), 1600);
    } catch (e) {
      setBusy("");
      alert(L("Gagal membuat JPG: ", "Could not create the JPG: ") + e.message);
    }
  }

  async function doPrint() {
    if (!docs.length) return;
    setBusy(L("Menyiapkan cetak...", "Preparing to print..."));
    await nextFrame();
    try {
      const canvases = await renderAll(300);
      const list = [];
      for (const [i, c] of canvases.entries())
        list.push({ blob: await canvasToBlob(c, "image/jpeg", 0.95), w: pages[i].w, h: pages[i].h });
      setBusy("");
      await print(list);
    } catch (e) {
      setBusy("");
      alert(L("Gagal menyiapkan cetak: ", "Could not prepare printing: ") + e.message);
    }
  }

  const none = !docs.length;
  return (
    <>
      <header>
        <h1>{L("Scan Dokumen", "Scan Document")}</h1>
        <div className="steps">
          <button type="button" aria-pressed={tab === "edit"} onClick={() => setTab("edit")}>
            {L("1. Atur dokumen", "1. Adjust documents")}
          </button>
          <button type="button" aria-pressed={tab === "page"} onClick={() => setTab("page")}>
            {L("2. Halaman & simpan", "2. Pages & save")}
          </button>
        </div>
        <div className="sp" />
        <button type="button" onClick={() => fileInput.current.click()}>
          {L("+ Tambah foto", "+ Add photo")}
        </button>
        <button type="button" className="pri" disabled={none} onClick={savePdf}>
          {L("Simpan PDF", "Save PDF")}
        </button>
        <button type="button" disabled={none} onClick={saveJpg}>
          {L("Simpan JPG", "Save JPG")}
        </button>
        <button type="button" disabled={none} onClick={doPrint}>
          {L("Cetak", "Print")}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            addFiles([...e.target.files]);
            e.target.value = "";
          }}
        />
      </header>

      {tab === "edit" ? (
        <main>
          <DocList
            docs={docs}
            currentId={currentId}
            onSelect={setCurrentId}
            onMove={moveDoc}
            onDelete={deleteDoc}
            onAdd={() => fileInput.current.click()}
          />
          <section className="work">
            {none && (
              <div className="empty">
                <b>{L("Masukkan foto dokumen atau KTP", "Add photos of documents or ID cards")}</b>
                <div>
                  {L(
                    <>
                      Tarik foto ke sini, tekan <b>{keyLabel("Ctrl+V")}</b> untuk menempel foto dari WhatsApp Web,
                      <br />
                      atau klik tombol di bawah. Bisa banyak foto sekaligus.
                    </>,
                    <>
                      Drag photos here, press <b>{keyLabel("Ctrl+V")}</b> to paste a photo from WhatsApp Web,
                      <br />
                      or click the button below. You can add several photos at once.
                    </>,
                  )}
                </div>
                <button type="button" className="pri" onClick={() => fileInput.current.click()}>
                  {L("Pilih foto", "Choose photos")}
                </button>
              </div>
            )}
            <div className="pane">
              <div className="ph">
                {L("Atur sudut", "Adjust corners")}
                <span className="sp" />
                <button
                  type="button"
                  disabled={!current}
                  title={L("Cari sudut dokumen lagi secara otomatis", "Find the document corners again automatically")}
                  onClick={() => updateDoc(current.id, { quad: detect(current.src).quad })}
                >
                  {L("Deteksi otomatis", "Auto-detect")}
                </button>
                <button
                  type="button"
                  disabled={!current}
                  title={L("Pakai seluruh foto tanpa dipotong", "Use the whole photo without cropping")}
                  onClick={() => updateDoc(current.id, { quad: fullQuad(current.W, current.H) })}
                >
                  {L("Seluruh foto", "Whole photo")}
                </button>
              </div>
              <CornerEditor doc={current} onChange={(quad) => updateDoc(current.id, { quad })} />
              <div className="hint">
                {L(
                  "Geser titik kuning ke sudut dokumen. Tarik tanda di tengah garis untuk menggeser satu sisi.",
                  "Drag the yellow dots to the document corners. Drag the handle in the middle of a line to move one side.",
                )}
              </div>
            </div>
            <ResultPreview
              doc={current}
              onRotate={(deg) => current && updateDoc(current.id, { rot: (current.rot + deg) % 360 })}
            />
          </section>
          <DocSettings
            doc={current}
            onChange={(patch) => updateDoc(current.id, patch)}
            onApplyAll={applyLookToAll}
            onDelete={() => deleteDoc(current.id)}
          />
        </main>
      ) : (
        <main>
          <PagesView pages={pages} watermark={watermark} />
          <PageSettings
            settings={settings}
            set={set}
            pageCount={pages.length}
            disabled={none}
            onPdf={savePdf}
            onJpg={saveJpg}
            onPrint={doPrint}
          />
        </main>
      )}

      <BusyOverlay text={busy} />
      <DropOverlay show={dragging} />
      {printArea}
    </>
  );
}
