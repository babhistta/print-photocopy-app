// Edit PDF: gabung, pisah, atur, kompres, gambar ke PDF, PDF ke JPG, nomor halaman, tanda air, teks & tanda tangan.
//
// Kiri: daftar alat. Tengah: file yang dimasukkan dan kartu halamannya. Kanan: pengaturan alat dan tombol simpan.
import { useCallback, useMemo, useRef, useState } from "react";
import { BusyOverlay, DropOverlay } from "../../shared/components/Overlays.jsx";
import { usePrintPages } from "../../shared/components/PrintPages.jsx";
import { useFileDrop, useHasWork, usePasteFiles, useStoredState } from "../../shared/hooks.js";
import { L, keyLabel } from "../../shared/i18n.js";
import { isImageFile, isPdfFile, nextFrame } from "../../shared/lib/files.js";
import FileChips from "./components/FileChips.jsx";
import { AlertDialog } from "./components/Modal.jsx";
import OptionsPanel from "./components/OptionsPanel.jsx";
import PageBar from "./components/PageBar.jsx";
import PageEditor from "./components/PageEditor.jsx";
import PageGrid from "./components/PageGrid.jsx";
import PasswordDialog from "./components/PasswordDialog.jsx";
import ToolList from "./components/ToolList.jsx";
import { runTool } from "./lib/actions.js";
import { DEFAULT_SETTINGS, withDefaults } from "./lib/constants.js";
import { finalName, suggestedName } from "./lib/fileName.js";
import { blankFile, blankPage, readImagePage, readPdf, rotatePage } from "./lib/pages.js";
import { closePdf } from "./lib/pdfjs.js";
import { preparePrint } from "./lib/print.js";
import { forgetThumbs } from "./lib/thumbs.js";

export default function PdfApp() {
  const [files, setFiles] = useState([]);
  const [pages, setPages] = useState([]);
  const [settings, setSettings] = useStoredState("bernice-pdf", DEFAULT_SETTINGS, withDefaults);
  const [name, setName] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState("");
  const [alertMsg, setAlertMsg] = useState(null);
  const [ask, setAsk] = useState(null); // permintaan kata sandi yang sedang tampil
  const [editId, setEditId] = useState(null);
  const [printArea, print] = usePrintPages();
  const fileInput = useRef(null);
  const dragRef = useRef(null); // id halaman yang sedang ditarik

  // Salinan terbaru untuk fungsi yang tidak dibuat ulang setiap render
  const pagesRef = useRef(pages);
  pagesRef.current = pages;
  const filesRef = useRef(files);
  filesRef.current = files;

  const fileById = useMemo(() => new Map(files.map((f) => [f.id, f])), [files]);
  const fileOf = useCallback((id) => fileById.get(id), [fileById]);

  useHasWork(pages.length > 0);

  const selectTool = (tool) => {
    setSettings((s) => ({ ...s, tool }));
    setResult(null);
  };
  const setTool = (tool, patch) => setSettings((s) => ({ ...s, [tool]: { ...s[tool], ...patch } }));

  /* ---------- memasukkan file ---------- */
  const askPassword = (fileName, wrong) =>
    new Promise((resolve) => {
      setBusy("");
      setAsk({
        name: fileName,
        wrong,
        resolve: (pw) => {
          setAsk(null);
          setBusy(L("Membaca file...", "Reading files..."));
          resolve(pw);
        },
      });
    });

  async function addFiles(list) {
    list = list.filter((f) => f && (isPdfFile(f) || isImageFile(f)));
    if (!list.length) return;
    setBusy(L("Membaca file...", "Reading files..."));
    await nextFrame();
    let color = filesRef.current.length;
    for (const f of list) {
      try {
        if (isPdfFile(f)) {
          const got = await readPdf(f, color, askPassword);
          if (!got) continue;
          setFiles((fs) => [...fs, got.file]);
          setPages((ps) => [...ps, ...got.pages]);
        } else {
          const got = await readImagePage(f, color);
          setFiles((fs) => [...fs, got.file]);
          setPages((ps) => [...ps, got.page]);
        }
        color++;
      } catch (e) {
        console.error(e);
        setAlertMsg(
          <>
            {L(`File "${f.name}" tidak bisa dibuka.`, `The file "${f.name}" could not be opened.`)}
            {e?.message && (
              <>
                <br />
                <small>{e.message}</small>
              </>
            )}
          </>,
        );
      }
    }
    setBusy("");
  }
  const dragging = useFileDrop(addFiles, () => !!dragRef.current);
  usePasteFiles(addFiles, isImageFile);

  /* ---------- file ---------- */
  function moveFile(i, k) {
    const next = files.slice();
    [next[i], next[i + k]] = [next[i + k], next[i]];
    const order = next.map((f) => f.id);
    setFiles(next);
    setPages((ps) => ps.slice().sort((a, b) => order.indexOf(a.fid) - order.indexOf(b.fid)));
  }
  function removeFile(id) {
    const f = fileOf(id);
    closePdf(f?.js);
    forgetThumbs(id);
    setFiles((fs) => fs.filter((x) => x.id !== id));
    setPages((ps) => ps.filter((p) => p.fid !== id));
  }
  function clearAll() {
    for (const f of files) {
      closePdf(f.js);
      forgetThumbs(f.id);
    }
    setFiles([]);
    setPages([]);
    setName("");
    setResult(null);
  }

  /* ---------- halaman ---------- */
  const onSelect = useCallback((id, sel) => setPages((ps) => ps.map((p) => (p.id === id ? { ...p, sel } : p))), []);
  const onDelete = useCallback((id) => setPages((ps) => ps.filter((p) => p.id !== id)), []);
  const onEdit = useCallback((id) => setEditId(id), []);
  const onRotate = useCallback(async (id, deg) => {
    const p = pagesRef.current.find((x) => x.id === id);
    if (!p) return;
    if (p.ann.length) {
      setAlertMsg(
        L(
          <>
            Halaman ini sudah diberi teks atau tanda tangan. Putar halaman <b>sebelum</b> menambah teks, atau hapus dulu isinya di
            jendela Edit.
          </>,
          <>
            This page already has text or a signature. Rotate the page <b>before</b> adding text, or remove it first in the Edit
            window.
          </>,
        ),
      );
      return;
    }
    const r = await rotatePage(p, deg);
    setPages((ps) => ps.map((x) => (x.id === id ? r : x)));
  }, []);
  function reorder(moveId, targetId, after) {
    setPages((ps) => {
      const moving = ps.find((p) => p.id === moveId);
      const rest = ps.filter((p) => p !== moving);
      let i = rest.findIndex((p) => p.id === targetId);
      if (after) i++;
      rest.splice(i, 0, moving);
      return rest;
    });
  }

  async function barAction(a) {
    if (a === "selectAll") setPages((ps) => ps.map((p) => ({ ...p, sel: true })));
    if (a === "selectNone") setPages((ps) => ps.map((p) => ({ ...p, sel: false })));
    if (a === "deleteSelected") setPages((ps) => ps.filter((p) => !p.sel));
    if (a === "reverse") setPages((ps) => ps.slice().reverse());
    if (a === "rotateSelected") {
      // halaman yang sudah diberi teks tidak ikut diputar
      const rotated = new Map();
      for (const p of pages) if (p.sel && !p.ann.length) rotated.set(p.id, await rotatePage(p, 90));
      setPages((ps) => ps.map((p) => rotated.get(p.id) || p));
    }
    if (a === "blank") {
      let f = files.find((x) => x.blank);
      if (!f) {
        f = blankFile();
        setFiles((fs) => [...fs, f]);
      }
      const p = await blankPage(f.id);
      setPages((ps) => [...ps, p]);
    }
  }

  /* ---------- menyimpan dan mencetak ---------- */
  const suggested = suggestedName(files, settings.tool);

  async function run() {
    if (!pages.length) return;
    setResult(null);
    try {
      setResult(await runTool({ pages, settings, name: finalName(name, suggested), fileOf, busy: setBusy }));
    } catch (e) {
      console.error(e);
      setResult({ text: e.message || String(e), ok: false });
    } finally {
      setBusy("");
    }
  }

  async function doPrint() {
    if (!pages.length) return;
    setBusy(L("Menyiapkan cetak...", "Preparing to print..."));
    try {
      const list = await preparePrint(pages, fileOf, settings.img, setBusy);
      setBusy("");
      await print(list);
    } catch (e) {
      setBusy("");
      setAlertMsg(L("Gagal menyiapkan cetak: ", "Could not prepare printing: ") + e.message);
    }
  }

  const editing = editId && pages.find((p) => p.id === editId);
  const selected = pages.filter((p) => p.sel).length;
  const brokenFiles = files.filter((f) => f.locked || f.lib === null).map((f) => f.name);
  const none = !pages.length;

  return (
    <>
      <header>
        <h1>Edit PDF</h1>
        <span className="sp" />
        <button type="button" className="pri" onClick={() => fileInput.current.click()}>
          {L("+ Tambah PDF / gambar", "+ Add PDF / image")}
        </button>
        <button type="button" disabled={none} onClick={clearAll}>
          {L("Kosongkan", "Clear")}
        </button>
        <button type="button" disabled={none} onClick={doPrint}>
          {L("Cetak", "Print")}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/pdf,.pdf,image/*"
          multiple
          hidden
          onChange={(e) => {
            addFiles([...e.target.files]);
            e.target.value = "";
          }}
        />
      </header>

      <main>
        <ToolList tool={settings.tool} onSelect={selectTool} label={L("Alat PDF", "PDF tools")} />

        <section className="work">
          <FileChips files={files} pages={pages} onMove={moveFile} onRemove={removeFile} />
          <PageBar count={pages.length} selected={selected} tool={settings.tool} onAction={barAction} />
          <div className="scroll">
            {none ? (
              <div className="empty">
                <b>{L("Masukkan file PDF atau gambar", "Add PDF files or images")}</b>
                <div>
                  {L(
                    <>
                      Tarik file ke sini, tekan <b>{keyLabel("Ctrl+V")}</b> untuk menempel gambar, atau klik tombol di bawah.
                      <br />
                      Bisa banyak file sekaligus.
                    </>,
                    <>
                      Drag files here, press <b>{keyLabel("Ctrl+V")}</b> to paste an image, or click the button below.
                      <br />
                      You can add several files at once.
                    </>,
                  )}
                </div>
                <button type="button" className="pri" onClick={() => fileInput.current.click()}>
                  {L("Pilih file", "Choose files")}
                </button>
              </div>
            ) : (
              <PageGrid
                pages={pages}
                fileOf={fileOf}
                settings={settings}
                dragRef={dragRef}
                onReorder={reorder}
                onSelect={onSelect}
                onRotate={onRotate}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            )}
          </div>
        </section>

        <OptionsPanel
          settings={settings}
          setTool={setTool}
          fileCount={files.length}
          selected={selected}
          brokenFiles={brokenFiles}
          name={name}
          setName={setName}
          suggested={suggested}
          disabled={none}
          onGo={run}
          result={result}
        />
      </main>

      {editing && (
        <PageEditor
          page={editing}
          number={pages.indexOf(editing) + 1}
          file={fileOf(editing.fid)}
          imgOpts={settings.img}
          onCancel={() => setEditId(null)}
          onDone={(ann) => {
            setPages((ps) => ps.map((p) => (p.id === editId ? { ...p, ann } : p)));
            setEditId(null);
          }}
        />
      )}
      {ask && <PasswordDialog key={ask.name + ask.wrong} name={ask.name} wrong={ask.wrong} onDone={ask.resolve} />}
      {alertMsg && <AlertDialog message={alertMsg} onClose={() => setAlertMsg(null)} />}
      <BusyOverlay text={busy} />
      <DropOverlay show={dragging} />
      {printArea}
    </>
  );
}
