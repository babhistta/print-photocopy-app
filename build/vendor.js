"use strict";
// Menyalin file pendukung pdf.js dan MediaPipe ke src/public/vendor, supaya aplikasi jalan tanpa internet.
// Kode pustakanya sendiri dibundel oleh Vite; yang disalin di sini hanya file data (font, peta karakter, wasm, model).
// Dijalankan otomatis setelah `npm install` (postinstall), atau manual: npm run vendor
const fs = require("fs");
const path = require("path");
const https = require("https");

const root = path.join(__dirname, "..");
const nm = (...p) => path.join(root, "node_modules", ...p);
const out = (...p) => path.join(root, "src", "public", "vendor", ...p);

function copy(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst, { recursive: true });
}

// pdf.js: font standar, peta karakter, wasm dan profil warna
for (const d of ["cmaps", "standard_fonts", "wasm", "iccs"]) {
  if (fs.existsSync(nm("pdfjs-dist", d))) copy(nm("pdfjs-dist", d), out("pdfjs", d));
}
// MediaPipe: mesin wasm untuk memisahkan orang dari latar (ganti warna latar pas foto)
for (const f of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) {
  copy(nm("@mediapipe", "tasks-vision", "wasm", f), out("mediapipe", "wasm", f));
}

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
  fs.mkdirSync(path.dirname(modelPath), { recursive: true });
  if (!fs.existsSync(modelPath) || fs.statSync(modelPath).size < 1e6) {
    process.stdout.write("Mengunduh model pemisah latar... ");
    try {
      await download(MODEL_URL, modelPath);
      console.log("selesai");
    } catch (e) {
      console.log("gagal (" + e.message + "). Fitur ganti warna latar butuh file ini; jalankan `npm run vendor` lagi saat ada internet.");
    }
  }
  console.log("File pendukung disalin ke src/public/vendor");
})();
