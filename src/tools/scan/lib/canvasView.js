// Menyesuaikan ukuran kanvas dengan kotaknya di layar (tajam di layar beresolusi tinggi).
// Hasil: { x: konteks gambar, W, H: ukuran dalam piksel layar }.
export function fitCanvas(cv, W, H) {
  const r = devicePixelRatio || 1;
  if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) {
    cv.width = Math.round(W * r);
    cv.height = Math.round(H * r);
    cv.style.width = W + "px";
    cv.style.height = H + "px";
  }
  const x = cv.getContext("2d");
  x.setTransform(r, 0, 0, r, 0, 0);
  x.clearRect(0, 0, W, H);
  return { x, W, H };
}
