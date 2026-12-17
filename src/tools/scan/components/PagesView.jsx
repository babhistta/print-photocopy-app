// Langkah 2: pratinjau halaman yang akan disimpan atau dicetak.
import { useEffect, useRef } from "react";
import { L, plural } from "../../../shared/i18n.js";
import { paperName, renderPage } from "../lib/pages.js";

export default function PagesView({ pages, watermark }) {
  if (!pages.length) {
    return (
      <section className="pages">
        <div className="note">
          {L("Belum ada dokumen. Tambahkan foto di langkah 1.", "No documents yet. Add photos in step 1.")}
        </div>
      </section>
    );
  }
  return (
    <section className="pages">
      {pages.map((pg, i) => (
        <div className="pg" key={i}>
          <PageCanvas page={pg} watermark={watermark} />
          <div>
            {L(
              `Halaman ${i + 1} · ${paperName(pg)} · ${pg.items.length} dokumen`,
              `Page ${i + 1} · ${paperName(pg)} · ${pg.items.length} ${plural(pg.items.length, "document", "documents")}`,
            )}
          </div>
        </div>
      ))}
    </section>
  );
}

function PageCanvas({ page, watermark }) {
  const ref = useRef(null);
  // Tinggi pratinjau kira-kira 330 px (atau lebar 300 px), digambar tajam sesuai layar.
  const dpi = Math.min(300 / (page.w / 25.4), 330 / (page.h / 25.4));

  useEffect(() => {
    const c = renderPage(page, dpi * (devicePixelRatio || 1), false, watermark);
    const el = ref.current;
    el.width = c.width;
    el.height = c.height;
    el.getContext("2d").drawImage(c, 0, 0);
  }, [page, dpi, watermark]);

  return <canvas ref={ref} style={{ width: (page.w * dpi) / 25.4 + "px", height: (page.h * dpi) / 25.4 + "px" }} />;
}
