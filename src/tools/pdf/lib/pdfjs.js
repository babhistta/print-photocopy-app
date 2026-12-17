// pdf.js: membaca dan menggambar halaman PDF.
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

// Font standar, peta karakter, wasm dan profil warna disalin ke public/vendor/pdfjs oleh build/vendor.js.
const V = new URL("/vendor/pdfjs/", location.href).href;

// Tugas pemuatan tiap dokumen, untuk menutupnya lagi (membebaskan memori).
const tasks = new WeakMap();

/** Membuka PDF. password boleh kosong; kalau salah/kurang, pdf.js melempar PasswordException. */
export async function loadPdf(data, password) {
  const task = pdfjs.getDocument({
    data,
    password,
    cMapUrl: V + "cmaps/",
    cMapPacked: true,
    standardFontDataUrl: V + "standard_fonts/",
    wasmUrl: V + "wasm/",
    iccUrl: V + "iccs/",
    isEvalSupported: false,
  });
  const doc = await task.promise;
  tasks.set(doc, task);
  return doc;
}

export function closePdf(doc) {
  try {
    const t = doc && tasks.get(doc);
    if (t) t.destroy();
    else if (doc && doc.destroy) doc.destroy();
  } catch {
    /* sudah tertutup */
  }
}
