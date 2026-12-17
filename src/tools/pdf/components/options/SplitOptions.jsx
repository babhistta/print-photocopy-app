// Pisah PDF: tiap halaman, menurut rentang, atau halaman yang dipilih.
import { L } from "../../../../shared/i18n.js";

export default function SplitOptions({ opts, set, selected }) {
  const modes = [
    ["each", L("Setiap halaman jadi 1 file", "Each page as its own file")],
    ["ranges", L("Menurut rentang halaman", "By page ranges")],
    ["sel", L("Halaman yang dipilih jadi 1 file", "Selected pages as one file")],
  ];
  return (
    <>
      <div className="sec">
        <span className="lb">{L("Cara memisah", "How to split")}</span>
        <div className="rad">
          {modes.map(([v, label]) => (
            <label key={v}>
              <input type="radio" name="splitMode" checked={opts.mode === v} onChange={() => set({ mode: v })} /> {label}
            </label>
          ))}
        </div>
      </div>
      {opts.mode === "ranges" && (
        <div className="sec">
          <label className="lb" htmlFor="ranges">
            {L("Rentang", "Ranges")}
          </label>
          <input
            type="text"
            id="ranges"
            value={opts.ranges}
            placeholder={L("contoh: 1-3, 4, 5-8", "e.g. 1-3, 4, 5-8")}
            onChange={(e) => set({ ranges: e.target.value })}
          />
          <div className="note">
            {L("Tiap rentang dipisah koma jadi 1 file.", "Each comma-separated range becomes one file.")}
          </div>
        </div>
      )}
      {opts.mode === "sel" && (
        <div className="note">
          {L(
            `Centang halaman di pojok kiri atas kartu. Sekarang ${selected} dipilih.`,
            `Tick pages in the top-left corner of each card. ${selected} selected now.`,
          )}
        </div>
      )}
    </>
  );
}
