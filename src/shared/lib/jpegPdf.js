// Membuat PDF sederhana dari gambar JPG: satu gambar memenuhi satu halaman.
// Dipakai Scan Dokumen dan Pas Foto/Polaroid/Cetak Foto. Tidak butuh pustaka tambahan.
//
// pages: [{ w, h, jpg, pw, ph }]
//   w, h   = ukuran halaman dalam mm
//   jpg    = isi file JPG (Uint8Array)
//   pw, ph = ukuran gambar JPG dalam piksel
export function jpegPdf(pages) {
  const enc = new TextEncoder();
  const parts = [];
  const offsets = [];
  let length = 0;
  const push = (v) => {
    const b = typeof v === "string" ? enc.encode(v) : v;
    parts.push(b);
    length += b.length;
  };
  const obj = (id, write) => {
    offsets[id] = length;
    push(id + " 0 obj\n");
    write();
    push("\nendobj\n");
  };
  const pt = (mm) => ((mm * 72) / 25.4).toFixed(3);

  // Kepala file: "%PDF-1.4" lalu baris berisi huruf non-ASCII (tanda file biner).
  push(new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52, 10, 37, 226, 227, 207, 211, 10]));
  const n = pages.length;
  obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => 3 + 3 * i + " 0 R").join(" ")}] >>`));

  pages.forEach((p, i) => {
    const id = 3 + 3 * i;
    const W = pt(p.w);
    const H = pt(p.h);
    const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    obj(id, () =>
      push(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`,
      ),
    );
    obj(id + 1, () => {
      push(
        `<< /Type /XObject /Subtype /Image /Width ${p.pw} /Height ${p.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`,
      );
      push(p.jpg);
      push("\nendstream");
    });
    obj(id + 2, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  });

  const xref = length;
  const total = 3 + 3 * n;
  push(
    `xref\n0 ${total}\n0000000000 65535 f \n` +
      offsets
        .slice(1)
        .map((o) => String(o).padStart(10, "0") + " 00000 n \n")
        .join("") +
      `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`,
  );
  return new Blob(parts, { type: "application/pdf" });
}
