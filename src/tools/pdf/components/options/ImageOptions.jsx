// Gambar ke PDF: ukuran kertas, arah, margin.
import Segmented from "../../../../shared/components/Segmented.jsx";
import { L } from "../../../../shared/i18n.js";

export default function ImageOptions({ opts, set }) {
  return (
    <>
      <div className="sec">
        <span className="lb">{L("Ukuran kertas untuk gambar", "Paper size for images")}</span>
        <Segmented
          options={[
            ["a4", "A4"],
            ["f4", "F4"],
            ["letter", "Letter"],
            ["a5", "A5"],
            ["fit", L("Sesuai gambar", "Fit to image")],
          ]}
          value={opts.size}
          onChange={(size) => set({ size })}
        />
      </div>
      {opts.size !== "fit" && (
        <div className="sec">
          <span className="lb">{L("Arah kertas", "Orientation")}</span>
          <Segmented
            options={[
              ["auto", L("Otomatis", "Automatic")],
              ["p", L("Tegak", "Portrait")],
              ["l", L("Mendatar", "Landscape")],
            ]}
            value={opts.orient}
            onChange={(orient) => set({ orient })}
          />
        </div>
      )}
      <div className="sec">
        <span className="lb">Margin</span>
        <Segmented
          options={[
            [0, L("Tanpa", "None")],
            [10, "10 mm"],
            [20, "20 mm"],
          ]}
          value={opts.margin}
          onChange={(margin) => set({ margin })}
        />
      </div>
      <div className="note">
        {L(
          "Pengaturan ini berlaku untuk semua halaman gambar, juga saat menggabung atau mencetak.",
          "These settings apply to every image page, also when merging or printing.",
        )}
      </div>
    </>
  );
}
