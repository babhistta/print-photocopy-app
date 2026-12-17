// Halaman cetak untuk Scan Dokumen dan Edit PDF.
//
// Tiap halaman sudah berupa gambar JPG. Saat mencetak, gambar ditaruh di <div id="print">,
// dan tiap ukuran kertas mendapat aturan @page sendiri. preload.js membaca aturan @page dan
// elemen "#print img" ini untuk mengirim ukuran kertas yang benar ke printer.
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { loadImage, nextFrame } from "../lib/files.js";

/**
 * Mengembalikan [elemen, cetak].
 * - elemen: taruh di halaman (tidak terlihat di layar, hanya saat mencetak)
 * - cetak(pages): pages = [{ blob, w, h }] dengan w, h dalam mm
 */
export function usePrintPages() {
  const [job, setJob] = useState(null);
  const jobRef = useRef(null);
  jobRef.current = job;

  useEffect(() => {
    const done = () => {
      for (const p of jobRef.current?.pages || []) URL.revokeObjectURL(p.url);
      setJob(null);
    };
    addEventListener("afterprint", done);
    return () => removeEventListener("afterprint", done);
  }, []);

  async function print(pages) {
    const sizes = [];
    const css = ["@page{margin:0}"];
    const list = pages.map((p) => {
      const key = p.w.toFixed(1) + "x" + p.h.toFixed(1);
      let i = sizes.indexOf(key);
      if (i < 0) {
        i = sizes.length;
        sizes.push(key);
        css.push(`@page p${i}{size:${p.w.toFixed(2)}mm ${p.h.toFixed(2)}mm;margin:0}`);
      }
      return { url: URL.createObjectURL(p.blob), w: p.w, h: p.h, page: "p" + i };
    });
    // Gambar dimuat dulu, supaya tidak ada halaman kosong di hasil cetak.
    await Promise.all(list.map((p) => loadImage(p.url).catch(() => null)));
    flushSync(() => setJob({ css: css.join("\n"), pages: list }));
    await nextFrame();
    window.print();
  }

  const element = (
    <>
      <style>{job?.css || ""}</style>
      <div id="print">
        {job?.pages.map((p, i) => (
          // Tinggi dikurangi sedikit supaya pembulatan tidak membuat halaman kosong tambahan.
          <img key={i} src={p.url} alt="" style={{ width: p.w + "mm", height: p.h - 0.15 + "mm", page: p.page }} />
        ))}
      </div>
    </>
  );
  return [element, print];
}
