// Pratinjau lembar kertas (kanan). Yang tampil di sini juga yang dicetak.
//
// preload.js membaca "#sheets .pgw" dan aturan @page untuk mengirim ukuran kertas yang benar ke printer.
import { useRef } from "react";
import { useElementSize } from "../../../shared/hooks.js";
import { L } from "../../../shared/i18n.js";
import { POL } from "../lib/constants.js";
import { geo, imgStyle, inkOn, wrapStyle } from "../lib/geometry.js";
import { cutLines } from "../lib/layout.js";
import MarginTest from "./MarginTest.jsx";

const PX_PER_MM = 96 / 25.4;

/** Skala tampilan dan jumlah kolom supaya semua lembar muat di layar. */
function fitZoom(W, H, n, avW, avH) {
  const Wp = W * PX_PER_MM;
  const Hp = H * PX_PER_MM;
  const label = n > 1 ? 26 : 0; // tulisan "Lembar 1 dari 2"
  let best = { z: 0, cols: 1 };
  for (let cols = 1; cols <= Math.max(1, n); cols++) {
    const rows = Math.ceil(n / cols);
    const z = Math.min((avW - 16 * (cols - 1)) / (cols * Wp), (avH - 16 * (rows - 1) - rows * label) / (rows * Hp), 2.4);
    if (z > best.z) best = { z, cols };
  }
  return { z: Math.max(best.z, 0.05), cols: best.cols };
}

/** Satu foto di lembar (dengan bingkai dan tulisan untuk polaroid). */
function Cell({ c, p, look }) {
  const box = { left: c.x + "mm", top: c.y + "mm", width: c.w + "mm", height: c.h + "mm" };
  if (look.mode !== "pol") {
    const b = look.border || 0;
    const g = geo(p, c.w - 2 * b, c.h - 2 * b, c.rot, look.fit);
    const photo = (
      <div className="iw" style={wrapStyle(g)}>
        <img src={p.url} alt="" style={imgStyle(g, p)} />
      </div>
    );
    return (
      <div className="cell" style={box}>
        {b > 0 ? (
          // Bingkai putih: foto diletakkan b mm ke dalam dari tepi kotak
          <div
            className="win"
            style={{ left: b + "mm", top: b + "mm", width: c.w - 2 * b + "mm", height: c.h - 2 * b + "mm", background: "#fff" }}
          >
            {photo}
          </div>
        ) : (
          photo
        )}
      </div>
    );
  }
  const t = POL[look.pol];
  const bottom = t.h - t.y - t.ih;
  const g = geo(p, t.iw, t.ih, false, "cover");
  return (
    <div className="cell" style={{ ...box, background: look.frame }}>
      <div className="win" style={{ left: t.x + "mm", top: t.y + "mm", width: t.iw + "mm", height: t.ih + "mm" }}>
        <div className="iw" style={wrapStyle(g)}>
          <img src={p.url} alt="" style={imgStyle(g, p)} />
        </div>
      </div>
      {look.capOn && p.cap && (
        <div
          className="cap"
          style={{
            top: t.y + t.ih + "mm",
            height: bottom + "mm",
            fontSize: Math.min(6, bottom * 0.36) + "mm",
            color: inkOn(look.frame),
          }}
        >
          {p.cap}
        </div>
      )}
    </div>
  );
}

/**
 * lay = susunan (atau null kalau tidak muat), test = { W, H, paper } saat tes margin,
 * photoOf(id), look = { mode, fit, pol, frame, capOn, lines, outline, border (mm) }
 */
export default function Sheets({ lay, test, photoOf, look, itemCount, onExitTest }) {
  const area = useRef(null);
  const { width, height } = useElementSize(area);
  const desktop = matchMedia("(min-width:901px)").matches;
  const avW = width || 600;
  const avH = desktop ? height || 500 : Math.max(380, innerHeight * 0.75);

  let summary = null;
  let pages = [];
  let W = 0;
  let H = 0;
  if (test) {
    ({ W, H } = test);
    summary = (
      <>
        <b>{L(`Tes margin ${test.paper}`, `Margin test ${test.paper}`)}</b>
        <span>
          {L(
            "Tekan Cetak, lalu lihat angka terkecil yang garisnya tercetak utuh di keempat sisi.",
            "Press Print, then find the smallest number whose line printed fully on all four sides.",
          )}
        </span>
        <button type="button" onClick={onExitTest}>
          {L("Selesai tes", "End test")}
        </button>
      </>
    );
    pages = [null];
  } else if (!lay) {
    summary = (
      <span className="err">
        {L(
          "Ada ukuran yang lebih besar dari area kertas. Pilih kertas lebih besar atau kecilkan margin.",
          "One of the sizes is larger than the paper area. Choose a larger paper or a smaller margin.",
        )}
      </span>
    );
  } else {
    ({ W, H } = lay);
    pages = lay.pages.length ? lay.pages : [[]];
    if (!itemCount)
      summary = (
        <>
          <b>{L("Belum ada foto", "No photos yet")}</b>
          <span>
            {L(
              "Unggah foto di panel kiri, atau seret foto langsung ke halaman ini.",
              "Upload photos in the left panel, or drag photos straight onto this page.",
            )}
          </span>
        </>
      );
  }

  const { z, cols } = pages.length ? fitZoom(W, H, pages.length, avW, avH) : { z: 1, cols: 1 };

  return (
    <main>
      {summary && <div className="sum">{summary}</div>}
      {/* Ukuran kertas untuk printer */}
      {pages.length > 0 && <style>{`@page{size:${W}mm ${H}mm;margin:0}`}</style>}
      <div ref={area} id="sheets" className={look.outline ? "ol" : ""} style={{ gridTemplateColumns: `repeat(${cols},auto)` }}>
        {pages.map((page, i) => (
          <div key={i} className="pgw">
            <div className="pg" style={{ width: W + "mm", height: H + "mm", "--h": H + "mm", "--z": z.toFixed(3) }}>
              {page === null ? (
                <MarginTest W={W} H={H} />
              ) : (
                <>
                  {look.lines &&
                    (() => {
                      const [xs, ys] = cutLines(page);
                      return (
                        <>
                          {xs.map((x) => (
                            <i key={"x" + x} className="lv" style={{ left: x + "mm" }} />
                          ))}
                          {ys.map((y) => (
                            <i key={"y" + y} className="lh" style={{ top: y + "mm" }} />
                          ))}
                        </>
                      );
                    })()}
                  {page.map((c, j) => {
                    const p = photoOf(c.pid);
                    return p ? <Cell key={j} c={c} p={p} look={look} /> : null;
                  })}
                </>
              )}
            </div>
            {pages.length > 1 && (
              <p className="pl">{L(`Lembar ${i + 1} dari ${pages.length}`, `Sheet ${i + 1} of ${pages.length}`)}</p>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
