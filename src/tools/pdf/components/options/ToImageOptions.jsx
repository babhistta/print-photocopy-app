// PDF ke JPG: resolusi, hanya halaman yang dipilih.
import Segmented from "../../../../shared/components/Segmented.jsx";
import { L } from "../../../../shared/i18n.js";

export default function ToImageOptions({ opts, set }) {
  return (
    <>
      <div className="sec">
        <span className="lb">{L("Resolusi", "Resolution")}</span>
        <Segmented options={[100, 150, 200, 300].map((d) => [d, d + " dpi"])} value={opts.dpi} onChange={(dpi) => set({ dpi })} />
        <div className="note">
          {L(
            "150 dpi cukup untuk WhatsApp. 300 dpi untuk dicetak ulang.",
            "150 dpi is enough for WhatsApp. 300 dpi for reprinting.",
          )}
        </div>
      </div>
      <label className="chk">
        <input type="checkbox" checked={opts.sel} onChange={(e) => set({ sel: e.target.checked })} />{" "}
        {L("Hanya halaman yang dipilih", "Selected pages only")}
      </label>
    </>
  );
}
