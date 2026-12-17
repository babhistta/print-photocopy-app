// Kerangka bersama Pas Foto, Polaroid, dan Cetak Foto.
//
// Bagian yang sama untuk ketiganya ada di sini: memasukkan foto, mengatur foto, kertas, pratinjau,
// simpan PDF, dan cetak. Bagian yang berbeda (pesanan, ukuran, isian di daftar foto) diberikan
// oleh tiap alat lewat `tool` (lihat src/tools/pas/tool.jsx, pol/tool.jsx, foto/tool.jsx).
import { useEffect, useMemo, useRef, useState } from "react";
import { DropOverlay } from "../../shared/components/Overlays.jsx";
import { useFileDrop, useHasWork, usePasteFiles, useStoredState } from "../../shared/hooks.js";
import { L } from "../../shared/i18n.js";
import { canvasToBytes, isImageFile, loadImage, safeName, saveBlob } from "../../shared/lib/files.js";
import { jpegPdf } from "../../shared/lib/jpegPdf.js";
import BackgroundPicker from "./components/BackgroundPicker.jsx";
import CropEditor from "./components/CropEditor.jsx";
import PaperPanel from "./components/PaperPanel.jsx";
import PhotoList from "./components/PhotoList.jsx";
import Sheets from "./components/Sheets.jsx";
import Tips from "./components/Tips.jsx";
import ToolHeader from "./components/ToolHeader.jsx";
import { backgroundPatch } from "./lib/background.js";
import { PAPERS, PHOTO_LOOK } from "./lib/constants.js";
import { drawPages } from "./lib/drawPages.js";
import { describe } from "./lib/fileName.js";
import { clampCenter } from "./lib/geometry.js";
import { layout } from "./lib/layout.js";

let photoSeq = 0;

/**
 * Pengaturan tersimpan. Bentuknya sama dengan versi sebelum React
 * ({ cfg: { pas: { paper, or, mg, gp } }, lines, outline, ... }), jadi pengaturan lama tetap terpakai.
 */
function useToolSettings(tool) {
  const defaults = { cfg: { [tool.mode]: tool.paperDefaults }, lines: true, outline: true, ...tool.settingsDefaults };
  return useStoredState("bernice-cetak-" + tool.mode, defaults, (saved) => {
    const s = { ...defaults };
    if (saved) {
      for (const k of ["lines", "outline", ...Object.keys(tool.settingsDefaults)]) if (saved[k] !== undefined) s[k] = saved[k];
      s.cfg = { [tool.mode]: { ...tool.paperDefaults, ...(saved.cfg?.[tool.mode] || {}) } };
      // Pengaturan kertas yang selalu kembali ke nilai awal saat alat dibuka
      for (const k of tool.resetOnOpen || []) s.cfg[tool.mode][k] = tool.paperDefaults[k];
      if (!PAPERS[s.cfg[tool.mode].paper]) s.cfg[tool.mode].paper = tool.paperDefaults.paper;
    }
    return s;
  });
}

export default function PhotoTool({ tool }) {
  const [photos, setPhotos] = useState([]);
  const [order, setOrder] = useState(tool.initialOrder); // pesanan khusus alat (baris ukuran pas foto)
  const [activeId, setActiveId] = useState(null);
  const [settings, setSettings] = useToolSettings(tool);
  const [testing, setTesting] = useState(false);
  const [name, setName] = useState("");
  const [pdfBusy, setPdfBusy] = useState(false);
  const [bgBusy, setBgBusy] = useState(false);
  const [bgStatus, setBgStatus] = useState("");

  const paper = settings.cfg[tool.mode];
  const set = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const setPaper = (patch) => setSettings((s) => ({ ...s, cfg: { ...s.cfg, [tool.mode]: { ...s.cfg[tool.mode], ...patch } } }));

  const photoById = useMemo(() => new Map(photos.map((p) => [p.id, p])), [photos]);
  const photoOf = (id) => photoById.get(id);
  const active = photoOf(activeId) || null;
  const ctx = { photos, order, settings, photoOf };

  useHasWork(photos.length > 0);

  /* ---------- susunan di kertas ---------- */
  const items = tool.items(ctx);
  // Susunan hanya dihitung ulang kalau ukuran/jumlah/kertas berubah (bukan saat foto digeser)
  const layoutKey = JSON.stringify([items, paper]);
  const layoutOpts = { allowRotate: tool.allowRotate, center: tool.center !== false };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lay = useMemo(() => layout(items, paper, layoutOpts), [layoutKey]);
  /** Susunan untuk pesanan lain (dipakai "Penuhi lembar"). */
  const layoutFor = (otherOrder) => layout(tool.items({ ...ctx, order: otherOrder }), paper, layoutOpts);

  const fit = tool.fit(settings);
  // Bingkai putih di dalam tiap foto (mm). Ukuran cetak tetap, foto mengecil sebesar bingkainya.
  const border = tool.border ? Math.max(0, +paper.bd || 0) : 0;
  /** Ukuran bagian foto (tanpa bingkai putih) yang tampil di editor. */
  const editorSize = (p, c) => {
    const [w, h] = tool.editorSize(p, c);
    return [Math.max(1, w - 2 * border), Math.max(1, h - 2 * border)];
  };
  const look = {
    mode: tool.mode,
    fit,
    pol: settings.pol,
    frame: settings.frame,
    capOn: settings.capOn,
    lines: settings.lines,
    outline: settings.outline,
    border,
  };
  const suggested = lay ? describe(items, tool.title, paper.paper, lay.pages.length) : tool.title;
  const fileName = () => safeName(name.trim().replace(/\.(pdf|png)$/i, "")) || suggested;

  /* ---------- foto ---------- */
  /** Mengubah foto; titik tengah selalu dibatasi supaya kotaknya tetap terisi. */
  function updatePhoto(id, patch) {
    setPhotos((list) =>
      list.map((p) => {
        if (p.id !== id) return p;
        const next = { ...p, ...patch };
        const [w, h] = editorSize(next, { ...ctx, photos: list });
        return { ...next, ...clampCenter(next, w, h) };
      }),
    );
  }
  /** Mengubah semua foto sekaligus (misalnya ukuran cetak untuk semua). */
  function updateAll(patchOf) {
    setPhotos((list) =>
      list.map((p) => {
        const next = { ...p, ...patchOf(p) };
        const [w, h] = editorSize(next, { ...ctx, photos: list });
        return { ...next, ...clampCenter(next, w, h) };
      }),
    );
  } // Bingkai berubah: kotak foto ikut berubah, jadi posisi foto di dalamnya dirapikan lagi
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => updateAll(() => ({})), [border]);

  async function addFiles(files) {
    files = files.filter(isImageFile);
    if (!files.length) return;
    const added = [];
    for (const f of files) {
      const url = URL.createObjectURL(f);
      try {
        const img = await loadImage(url);
        added.push({
          id: "p" + ++photoSeq,
          name: f.name,
          url,
          img,
          iw: img.naturalWidth || 1,
          ih: img.naturalHeight || 1,
          ...PHOTO_LOOK,
          bg: null,
          bgT: 50,
          orig: null,
          mask: null,
          ...tool.newPhoto(settings),
        });
      } catch {
        URL.revokeObjectURL(url);
      }
    }
    if (!added.length) return;
    setPhotos((list) => [...list, ...added]);
    if (tool.onAdded) setOrder((o) => tool.onAdded(o, added));
    setActiveId(added[0].id);
    setTesting(false);
  }
  const dragging = useFileDrop(addFiles);
  usePasteFiles(addFiles, isImageFile);

  function deletePhoto(id) {
    const p = photoOf(id);
    if (p) {
      URL.revokeObjectURL(p.url);
      if (p.orig && p.orig.url !== p.url) URL.revokeObjectURL(p.orig.url);
    }
    const rest = photos.filter((x) => x.id !== id);
    setPhotos(rest);
    if (tool.onRemoved) setOrder((o) => tool.onRemoved(o, id));
    if (activeId === id) setActiveId(rest[0]?.id || null);
  }

  /* ---------- ganti warna latar (pas foto) ---------- */
  async function runBackground(list, color, edgeOf) {
    if (bgBusy) return;
    setBgBusy(true);
    try {
      for (const [i, p] of list.entries()) {
        setBgStatus(
          list.length > 1
            ? L(`Memproses foto ${i + 1} dari ${list.length}…`, `Processing photo ${i + 1} of ${list.length}…`)
            : p.mask || !color
              ? L("Memproses…", "Processing…")
              : L("Memisahkan orang dari latar…", "Separating the person from the background…"),
        );
        const patch = await backgroundPatch(p, color, edgeOf(p));
        setPhotos((ps) => ps.map((x) => (x.id === p.id ? { ...x, ...patch } : x)));
      }
      setBgStatus("");
    } catch (e) {
      console.error(e);
      setBgStatus(L("Gagal memproses foto. ", "Could not process the photo. ") + (e?.message || ""));
    } finally {
      setBgBusy(false);
    }
  }
  // Geser "Batas tepi": diproses ulang sebentar setelah berhenti digeser
  const edgeTimer = useRef(0);
  const pendingEdge = useRef(null);
  function changeEdge(v) {
    updatePhoto(active.id, { bgT: v });
    clearTimeout(edgeTimer.current);
    pendingEdge.current = { ...active, bgT: v };
    edgeTimer.current = setTimeout(() => {
      const p = pendingEdge.current;
      if (p.bg) runBackground([p], p.bg, () => p.bgT);
    }, 180);
  }
  useEffect(() => () => clearTimeout(edgeTimer.current), []);

  /* ---------- simpan dan cetak ---------- */
  async function savePdf() {
    if (!lay || !lay.pages.length || testing) return;
    setPdfBusy(true);
    try {
      const canvases = await drawPages(lay, photoOf, look);
      const pages = [];
      for (const c of canvases) {
        pages.push({ w: lay.W, h: lay.H, pw: c.width, ph: c.height, jpg: await canvasToBytes(c, "image/jpeg", 0.95) });
        c.width = c.height = 0;
      }
      saveBlob(jpegPdf(pages), fileName() + ".pdf");
    } finally {
      setPdfBusy(false);
    }
  }

  // Judul dokumen dipakai sebagai nama file saat "Simpan sebagai PDF" di jendela cetak
  useEffect(() => {
    const title = document.title;
    const restore = () => (document.title = title);
    addEventListener("afterprint", restore);
    return () => removeEventListener("afterprint", restore);
  }, []);
  function print() {
    if (!testing && !(lay && lay.pages.length)) return;
    document.title = testing ? L(`Tes margin kertas ${paper.paper}`, `Paper margin test ${paper.paper}`) : fileName();
    window.print();
  }

  /* ---------- tampilan ---------- */
  const [a, b] = PAPERS[paper.paper];
  const test = testing ? { W: Math.min(a, b), H: Math.max(a, b), paper: paper.paper } : null;
  const step = photos.length ? 3 : 2; // nomor bagian (bagian "Atur foto" hanya ada kalau ada foto)
  const { OrderPanel, PhotoControls } = tool;

  return (
    <>
      <ToolHeader
        title={tool.title}
        name={name}
        setName={setName}
        suggested={suggested}
        pdfDisabled={testing}
        pdfBusy={pdfBusy}
        onPdf={savePdf}
        onPrint={print}
      />
      <div className="app">
        <aside>
          <PhotoList
            photos={photos}
            active={activeId}
            dragging={dragging}
            onSelect={setActiveId}
            onDelete={deletePhoto}
            onAdd={addFiles}
            renderControls={(p) => (
              <PhotoControls photo={p} {...ctx} setOrder={setOrder} setActiveId={setActiveId} updatePhoto={updatePhoto} />
            )}
          />

          {active && (
            <CropEditor
              photo={active}
              number={photos.indexOf(active) + 1}
              size={editorSize(active, ctx)}
              fit={fit}
              faceGuide={tool.faceGuide}
              hint={
                fit === "contain"
                  ? L(
                      "Mode Utuh: foto dicetak utuh tanpa dipotong, sisa tepinya putih.",
                      "Whole mode: the photo is printed uncropped, with white edges.",
                    )
                  : tool.faceGuide
                    ? L(
                        "Seret untuk menggeser, gulir mouse untuk zoom. Garis oval membantu posisi wajah.",
                        "Drag to move, scroll the mouse to zoom. The oval helps position the face.",
                      )
                    : L("Seret untuk menggeser, gulir mouse untuk zoom.", "Drag to move, scroll the mouse to zoom.")
              }
              onChange={(patch) => updatePhoto(active.id, patch)}
            >
              {tool.background && (
                <BackgroundPicker
                  photo={active}
                  photoCount={photos.length}
                  busy={bgBusy}
                  status={bgStatus}
                  onPick={(color) => runBackground([active], color, (p) => p.bgT)}
                  onEdge={changeEdge}
                  onApplyAll={() => runBackground(photos, active.bg, () => active.bgT)}
                />
              )}
            </CropEditor>
          )}

          <section>
            <h2>
              {step}. {tool.orderTitle}
            </h2>
            <OrderPanel {...ctx} activeId={activeId} setOrder={setOrder} set={set} updateAll={updateAll} layoutFor={layoutFor} />
          </section>

          <PaperPanel
            number={step + 1}
            paper={paper}
            setPaper={setPaper}
            border={tool.border}
            look={settings}
            setLook={set}
            onTest={() => setTesting(true)}
          />
          <Tips extra={tool.tips} />
        </aside>

        <Sheets
          lay={lay}
          test={test}
          photoOf={photoOf}
          look={look}
          itemCount={items.length}
          onExitTest={() => setTesting(false)}
        />
      </div>
      <DropOverlay show={dragging} />
    </>
  );
}
