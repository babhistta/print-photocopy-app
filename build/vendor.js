"use strict";
// Menyalin pustaka yang dipakai halaman ke app/vendor, supaya aplikasi jalan tanpa internet.
// Dijalankan otomatis setelah `npm install` (postinstall), atau manual: npm run vendor
const fs = require("fs");
const path = require("path");
const https = require("https");

const root = path.join(__dirname, "..");
const nm = (...p) => path.join(root, "node_modules", ...p);
const out = (...p) => path.join(root, "app", "vendor", ...p);

function copy(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst, { recursive: true });
}

// pdf.js: menampilkan halaman PDF
copy(nm("pdfjs-dist", "build", "pdf.min.mjs"), out("pdfjs", "pdf.min.mjs"));
copy(nm("pdfjs-dist", "build", "pdf.worker.min.mjs"), out("pdfjs", "pdf.worker.min.mjs"));
for (const d of ["cmaps", "standard_fonts", "wasm", "iccs"]) {
  if (fs.existsSync(nm("pdfjs-dist", d))) copy(nm("pdfjs-dist", d), out("pdfjs", d));
}
// pdf-lib: menyusun dan mengubah PDF
copy(nm("pdf-lib", "dist", "pdf-lib.min.js"), out("pdf-lib.min.js"));
// MediaPipe: memisahkan orang dari latar (ganti warna latar pas foto)
copy(nm("@mediapipe", "tasks-vision", "vision_bundle.mjs"), out("mediapipe", "vision_bundle.mjs"));
copy(nm("@mediapipe", "tasks-vision", "wasm", "vision_wasm_internal.js"), out("mediapipe", "wasm", "vision_wasm_internal.js"));
copy(nm("@mediapipe", "tasks-vision", "wasm", "vision_wasm_internal.wasm"), out("mediapipe", "wasm", "vision_wasm_internal.wasm"));

// Model segmentasi (rambut, wajah, badan, baju, latar). Diunduh sekali saja.
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite";
const modelPath = out("mediapipe", "selfie_multiclass.tflite");

function download(url, dst, redirects = 5) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
          res.resume();
          return resolve(download(res.headers.location, dst, redirects - 1));
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error("HTTP " + res.statusCode));
        }
        const tmp = dst + ".part";
        const f = fs.createWriteStream(tmp);
        res.pipe(f);
        f.on("finish", () => f.close(() => { fs.renameSync(tmp, dst); resolve(); }));
        f.on("error", reject);
      })
      .on("error", reject);
  });
}

(async () => {
  if (!fs.existsSync(modelPath) || fs.statSync(modelPath).size < 1e6) {
    process.stdout.write("Mengunduh model pemisah latar... ");
    try {
      await download(MODEL_URL, modelPath);
      console.log("selesai");
    } catch (e) {
      console.log("gagal (" + e.message + "). Fitur ganti warna latar butuh file ini; jalankan `npm run vendor` lagi saat ada internet.");
    }
  }
  console.log("Pustaka disalin ke app/vendor");
})();
