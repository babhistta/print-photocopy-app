// Nomor halaman: posisi, format, nomor awal, ukuran, sampul tanpa nomor.
import Segmented from "../../../../shared/components/Segmented.jsx";
import { L } from "../../../../shared/i18n.js";
import Range from "./Range.jsx";

export default function NumberOptions({ opts, set }) {
  const formats = [
    ["n", "1"],
    ["h", L("Halaman 1", "Page 1")],
    ["nN", "1 / 10"],
    ["hN", L("Halaman 1 dari 10", "Page 1 of 10")],
  ];
  return (
    <>
      <div className="sec">
        <span className="lb">{L("Posisi", "Position")}</span>
        {/* t = atas, b = bawah; l = kiri, c = tengah, r = kanan */}
        <Segmented
          className="pos"
          options={[
            ["tl", "↖"],
            ["tc", "↑"],
            ["tr", "↗"],
            ["bl", "↙"],
            ["bc", "↓"],
            ["br", "↘"],
          ]}
          value={opts.pos}
          onChange={(pos) => set({ pos })}
        />
      </div>
      <div className="sec">
        <label className="lb" htmlFor="numFmt">
          Format
        </label>
        <select id="numFmt" value={opts.fmt} onChange={(e) => set({ fmt: e.target.value })}>
          {formats.map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="sec">
        <label className="lb" htmlFor="numStart">
          {L("Mulai dari nomor", "Start at number")}
        </label>
        <input type="number" id="numStart" min="1" value={opts.start} onChange={(e) => set({ start: +e.target.value })} />
      </div>
      <Range
        label={L("Ukuran huruf", "Font size")}
        min={7}
        max={24}
        value={opts.size}
        unit=" pt"
        onChange={(size) => set({ size })}
      />
      <label className="chk">
        <input type="checkbox" checked={opts.skip} onChange={(e) => set({ skip: e.target.checked })} />{" "}
        {L("Halaman pertama (sampul) tanpa nomor", "No number on the first page (cover)")}
      </label>
    </>
  );
}
