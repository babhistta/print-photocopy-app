// Panel kanan: penjelasan alat, pengaturannya, nama file hasil, dan tombol utama.
import { L } from "../../../shared/i18n.js";
import { TOOLS } from "../lib/constants.js";
import CompressOptions from "./options/CompressOptions.jsx";
import ImageOptions from "./options/ImageOptions.jsx";
import NumberOptions from "./options/NumberOptions.jsx";
import SplitOptions from "./options/SplitOptions.jsx";
import ToImageOptions from "./options/ToImageOptions.jsx";
import WatermarkOptions from "./options/WatermarkOptions.jsx";

// Komponen pengaturan untuk tiap alat (alat yang tidak ada di sini tidak punya pengaturan)
const OPTIONS = {
  split: SplitOptions,
  compress: CompressOptions,
  img: ImageOptions,
  toimg: ToImageOptions,
  num: NumberOptions,
  wm: WatermarkOptions,
};

/**
 * settings = semua pengaturan, setTool(alat, perubahan) mengubah pengaturan satu alat.
 * fileCount, selected = jumlah file dan halaman terpilih; brokenFiles = nama file yang terkunci/rusak.
 */
export default function OptionsPanel({
  settings,
  setTool,
  fileCount,
  selected,
  brokenFiles,
  name,
  setName,
  suggested,
  disabled,
  onGo,
  result,
}) {
  const tool = settings.tool;
  const info = TOOLS[tool];
  const Options = OPTIONS[tool];

  return (
    <aside className="opts">
      <h2>{info.title}</h2>
      <p className="d">{info.desc}</p>
      <div className="obody">
        {Options && <Options opts={settings[tool]} set={(patch) => setTool(tool, patch)} selected={selected} />}
        {tool === "merge" && fileCount < 2 && (
          <div className="note">
            {L(
              "Tambahkan dua file PDF atau lebih. Gambar juga bisa ikut digabung.",
              "Add two or more PDF files. Images can be merged too.",
            )}
          </div>
        )}
        {tool === "edit" && (
          <div className="note">
            {L(
              <>
                Di jendela edit: <b>Teks</b> untuk menulis, <b>Tanggal</b> untuk tanggal hari ini, <b>Tanda tangan</b> untuk
                menggambar tanda tangan dengan mouse, dan <b>Gambar</b> untuk menempel foto tanda tangan atau stempel.
              </>,
              <>
                In the edit window: <b>Text</b> to write, <b>Date</b> for today&apos;s date, <b>Signature</b> to draw a signature
                with the mouse, and <b>Image</b> to place a photo of a signature or stamp.
              </>,
            )}
          </div>
        )}
        {brokenFiles.length > 0 && (
          <div className="warn">
            {L(
              `${brokenFiles.join(", ")} terkunci atau rusak, jadi halamannya disalin sebagai gambar.`,
              `${brokenFiles.join(", ")} is locked or damaged, so its pages are copied as images.`,
            )}
          </div>
        )}
      </div>
      <div className="sec">
        <label className="lb" htmlFor="fname">
          {L("Nama file hasil", "Output file name")}
        </label>
        <input
          type="text"
          id="fname"
          spellCheck={false}
          translate="no"
          placeholder={suggested}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <button type="button" className="pri wide" disabled={disabled} onClick={onGo}>
        {info.go}
      </button>
      <div className="res" role="status">
        {result && <div className={result.ok ? "ok" : "bad"}>{result.text}</div>}
      </div>
    </aside>
  );
}
