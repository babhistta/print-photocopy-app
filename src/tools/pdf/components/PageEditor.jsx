// Jendela "Edit halaman": menambah teks, tanggal, tanda tangan, atau gambar (stempel) di atas halaman.
//
// Letak isi tambahan disimpan sebagai pecahan dari lebar/tinggi halaman (0 = kiri/atas, 1 = kanan/bawah),
// jadi tetap benar berapa pun ukuran halaman di layar atau di PDF hasil.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { L, locale } from "../../../shared/i18n.js";
import { canvasToBlob, loadImage, makeCanvas } from "../../../shared/lib/files.js";
import { displaySize, imgPageRect } from "../lib/pageSize.js";
import { Modal } from "./Modal.jsx";
import SignaturePad from "./SignaturePad.jsx";

const SIZES = [8, 10, 11, 12, 14, 16, 20, 24, 32, 40];
const COLORS = ["#000000", "#1b5fbf", "#d61f26"];
let keySeq = 0;

/** Gambar jadi PNG; bagian putih bisa dibuang supaya tanda tangan/stempel tidak menutupi tulisan. */
async function toPng(im, removeWhite) {
  const k = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight));
  const c = makeCanvas(Math.round(im.naturalWidth * k), Math.round(im.naturalHeight * k));
  const x = c.getContext("2d");
  x.drawImage(im, 0, 0, c.width, c.height);
  if (removeWhite) {
    const d = x.getImageData(0, 0, c.width, c.height);
    const a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const m = Math.min(a[i], a[i + 1], a[i + 2]);
      if (m > 235) a[i + 3] = 0;
      else if (m > 200) a[i + 3] = Math.round((a[i + 3] * (235 - m)) / 35);
    }
    x.putImageData(d, 0, 0);
  }
  const blob = await canvasToBlob(c, "image/png");
  const url = URL.createObjectURL(blob);
  return { png: new Uint8Array(await blob.arrayBuffer()), url, el: await loadImage(url), ratio: c.height / c.width };
}

/** Teks yang bisa diketik langsung di halaman. Isinya tidak dikendalikan React supaya kursor tidak melompat. */
function EditableText({ item, fontPx, onText, autoFocus, selectAll }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    ref.current.textContent = item.text;
    if (autoFocus) {
      ref.current.focus();
      // "Ketik di sini" langsung terpilih supaya tertimpa saat mengetik; tanggal tidak
      if (selectAll) document.getSelection().selectAllChildren(ref.current);
    }
    // hanya saat pertama dipasang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      ref={ref}
      className="tx"
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      style={{ fontSize: fontPx, color: item.color }}
      onInput={(e) => onText(e.currentTarget.innerText.replace(/\n$/, ""))}
    />
  );
}

/**
 * page = halaman yang diedit, file = file asalnya, imgOpts = pengaturan kertas gambar.
 * onDone(ann) menyimpan isi tambahan; onCancel membuang perubahan.
 */
export default function PageEditor({ page: p, number, file, imgOpts, onDone, onCancel }) {
  const [W, H] = displaySize(p, imgOpts);
  const s = Math.min(Math.min(innerHeight - 190, 1100) / H, Math.min(innerWidth - 120, 1200) / W);
  const cw = Math.round(W * s);
  const ch = Math.round(H * s);

  const canvas = useRef(null);
  const [items, setItems] = useState(() => p.ann.map((a) => ({ ...a, key: ++keySeq })));
  const [selKey, setSelKey] = useState(null);
  const [focus, setFocus] = useState(null); // { key, selectAll }: teks baru yang langsung siap diketik
  const [size, setSize] = useState(12);
  const [color, setColor] = useState(COLORS[0]);
  const [removeWhite, setRemoveWhite] = useState(true);
  const [signing, setSigning] = useState(false);
  const imageInput = useRef(null);

  const sel = items.find((it) => it.key === selKey) || null;
  const selText = sel && sel.type === "text" ? sel : null;
  const update = (key, patch) => setItems((list) => list.map((it) => (it.key === key ? { ...it, ...patch } : it)));

  // Halaman digambar sebagai latar (2× supaya tajam)
  useEffect(() => {
    const cv = canvas.current;
    const k = 2;
    cv.width = cw * k;
    cv.height = ch * k;
    (async () => {
      if (p.kind === "pdf") {
        const pg = await file.js.getPage(p.idx + 1);
        await pg.render({ canvas: cv, viewport: pg.getViewport({ scale: s * k, rotation: (pg.rotate + p.rot) % 360 }) }).promise;
      } else {
        const r = imgPageRect(p, imgOpts);
        const x = cv.getContext("2d");
        x.fillStyle = "#fff";
        x.fillRect(0, 0, cv.width, cv.height);
        if (!p.blank) x.drawImage(p.img.el, r.x * s * k, r.y * s * k, r.w * s * k, r.h * s * k);
      }
    })().catch((e) => console.error(e));
    // digambar sekali saat jendela dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addText(date) {
    const text = date
      ? new Date().toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })
      : L("Ketik di sini", "Type here");
    const key = ++keySeq;
    setItems((list) => [...list, { key, type: "text", x: 0.1, y: (0.1 + 0.04 * list.length) % 0.8, s: size / H, color, text }]);
    setSelKey(key);
    setFocus({ key, selectAll: !date });
  }

  async function addImage(im, white) {
    const { png, url, el, ratio } = await toPng(im, white);
    const w = 0.3;
    const key = ++keySeq;
    setItems((list) => [...list, { key, type: "img", x: 0.55, y: 0.7, w, h: w * ratio * (W / H), png, url, el }]);
    setSelKey(key);
  }

  function changeSize(v) {
    setSize(v);
    if (selText) update(selText.key, { s: v / H });
  }
  function changeColor(c) {
    setColor(c);
    if (selText) update(selText.key, { color: c });
  }

  // Menggeser (atau mengubah ukuran gambar lewat pojok kanan bawah)
  function startDrag(e, it) {
    setSelKey(it.key);
    if (e.target.closest(".tx") && !e.target.closest(".mv")) return; // klik di teks = mengetik
    e.preventDefault();
    const resize = e.target.classList.contains("hd");
    const el = e.currentTarget;
    const sx = e.clientX;
    const sy = e.clientY;
    const a0 = { ...it };
    el.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const dx = (ev.clientX - sx) / cw;
      const dy = (ev.clientY - sy) / ch;
      if (resize) {
        const w = Math.max(0.02, a0.w + dx);
        update(it.key, { w, h: (w * a0.h) / a0.w });
      } else {
        update(it.key, { x: Math.min(0.98, Math.max(-0.02, a0.x + dx)), y: Math.min(0.98, Math.max(-0.02, a0.y + dy)) });
      }
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
  }

  function finish() {
    // eslint-disable-next-line no-unused-vars
    onDone(items.filter((a) => a.type !== "text" || a.text.trim()).map(({ key, ...a }) => a));
  }

  const toolbar = (
    <>
      <span className="sp" />
      <div className="etb">
        <button type="button" onClick={() => addText(false)}>
          {L("+ Teks", "+ Text")}
        </button>
        <button type="button" onClick={() => addText(true)}>
          {L("+ Tanggal", "+ Date")}
        </button>
        <button type="button" onClick={() => setSigning(true)}>
          {L("✍ Tanda tangan", "✍ Signature")}
        </button>
        <button type="button" onClick={() => imageInput.current.click()}>
          {L("🖼 Gambar", "🖼 Image")}
        </button>
        <label
          className="chk"
          title={L(
            "Bagian putih gambar tanda tangan/stempel jadi tembus pandang",
            "White parts of a signature/stamp image become transparent",
          )}
        >
          <input type="checkbox" checked={removeWhite} onChange={(e) => setRemoveWhite(e.target.checked)} />{" "}
          {L("Latar putih gambar dibuang", "Remove white background")}
        </label>
        <span className="vr" />
        <select
          title={L("Ukuran huruf", "Font size")}
          value={selText ? Math.round(selText.s * H) : size}
          onChange={(e) => changeSize(+e.target.value)}
        >
          {/* ukuran teks lama yang tidak ada di daftar tetap ditampilkan */}
          {[...new Set([...SIZES, selText ? Math.round(selText.s * H) : size])]
            .sort((a, b) => a - b)
            .map((v) => (
              <option key={v} value={v}>
                {v} pt
              </option>
            ))}
        </select>
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            className="cl"
            style={{ background: c }}
            aria-pressed={(selText ? selText.color : color) === c}
            aria-label={L(`Warna ${c}`, `Colour ${c}`)}
            onClick={() => changeColor(c)}
          />
        ))}
        <span className="vr" />
        <button
          type="button"
          disabled={!sel}
          onClick={() => {
            setItems((list) => list.filter((it) => it !== sel));
            setSelKey(null);
          }}
        >
          {L("Hapus yang dipilih", "Delete selected")}
        </button>
      </div>
      <input
        ref={imageInput}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files[0];
          e.target.value = "";
          if (f) addImage(await loadImage(f), removeWhite);
        }}
      />
    </>
  );

  return (
    <>
      <Modal
        title={L(`Edit halaman ${number}`, `Edit page ${number}`)}
        tools={toolbar}
        className="big"
        boxStyle={{ width: Math.max(cw + 80, 760), height: "calc(100vh - 30px)" }}
        footer={
          <>
            <span className="note" style={{ marginRight: "auto", alignSelf: "center" }}>
              {L(
                "Seret kotak biru untuk memindah. Klik teks untuk mengetik. Tarik pojok kanan bawah untuk mengubah ukuran gambar.",
                "Drag the blue tab to move. Click text to type. Drag the bottom-right corner to resize an image.",
              )}
            </span>
            <button type="button" onClick={onCancel}>
              {L("Batal", "Cancel")}
            </button>
            <button type="button" className="pri" onClick={finish}>
              {L("Selesai", "Done")}
            </button>
          </>
        }
      >
        <div className="stageWrap">
          <div className="stage" style={{ width: cw, height: ch }}>
            <canvas ref={canvas} onPointerDown={() => setSelKey(null)} />
            {items.map((it) => (
              <div
                key={it.key}
                className={"it" + (it.key === selKey ? " on" : "")}
                style={{
                  left: it.x * cw,
                  top: it.y * ch,
                  ...(it.type === "img" ? { width: it.w * cw, height: it.h * ch } : null),
                }}
                onPointerDown={(e) => startDrag(e, it)}
              >
                <span className="mv">⠿ {L("geser", "move")}</span>
                {it.type === "text" ? (
                  <EditableText
                    item={it}
                    fontPx={it.s * ch}
                    autoFocus={it.key === focus?.key}
                    selectAll={focus?.selectAll}
                    onText={(text) => update(it.key, { text })}
                  />
                ) : (
                  <>
                    <img src={it.url} alt="" />
                    <span className="hd" />
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </Modal>
      {signing && (
        <SignaturePad
          onCancel={() => setSigning(false)}
          onUse={(im) => {
            setSigning(false);
            addImage(im, false);
          }}
        />
      )}
    </>
  );
}
