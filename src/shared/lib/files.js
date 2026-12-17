// Bantuan kecil untuk file, gambar dan kanvas yang dipakai semua alat.

/** Menyimpan file. Di aplikasi, file langsung masuk folder hasil (diatur main.js lewat "will-download"). */
export function saveBlob(blob, name) {
  const a = document.createElement("a");
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 8000);
}

/** Nama file yang aman untuk Windows: tanpa \ / : * ? " < > | */
export const safeName = (s) =>
  String(s)
    .replace(/[\\/:*?"<>|]+/g, "-")
    .trim();

/** Membuat kanvas kosong. */
export function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/** Kanvas jadi file (Blob). */
export const canvasToBlob = (c, type = "image/png", quality) => new Promise((r) => c.toBlob(r, type, quality));

/** Kanvas jadi isi file JPG/PNG (Uint8Array). */
export const canvasToBytes = async (c, type, quality) =>
  new Uint8Array(await (await canvasToBlob(c, type, quality)).arrayBuffer());

/** Membuka file gambar jadi elemen <img>. */
export function loadImage(blobOrUrl) {
  const url = typeof blobOrUrl === "string" ? blobOrUrl : URL.createObjectURL(blobOrUrl);
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error("Format gambar tidak didukung"));
    img.src = url;
  });
}

/** Menunggu sebentar supaya layar sempat digambar ulang (misalnya untuk menampilkan "Memproses..."). */
export const nextFrame = () => new Promise((r) => setTimeout(r, 20));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export const isImageFile = (f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|bmp|gif|heic)$/i.test(f.name);
export const isPdfFile = (f) => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
