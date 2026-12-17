// Hook React yang dipakai beberapa alat.
import { useEffect, useRef, useState } from "react";

/**
 * File yang ditarik dari Windows Explorer / Finder ke jendela.
 * Mengembalikan true selama file sedang ditarik di atas jendela (untuk menampilkan bingkai kuning).
 * skip(): kembalikan true untuk mengabaikan tarikan (misalnya saat kartu halaman sedang dipindah).
 */
export function useFileDrop(onFiles, skip) {
  const [dragging, setDragging] = useState(false);
  const cb = useRef(onFiles);
  const skipRef = useRef(skip);
  cb.current = onFiles;
  skipRef.current = skip;

  useEffect(() => {
    let depth = 0;
    const hasFiles = (e) => [...(e.dataTransfer?.types || [])].includes("Files");
    const enter = (e) => {
      if (skipRef.current?.() || !hasFiles(e)) return;
      depth++;
      setDragging(true);
    };
    const leave = () => {
      if (--depth <= 0) {
        depth = 0;
        setDragging(false);
      }
    };
    const over = (e) => e.preventDefault();
    const drop = (e) => {
      e.preventDefault();
      depth = 0;
      setDragging(false);
      if (!skipRef.current?.() && e.dataTransfer.files.length) cb.current([...e.dataTransfer.files]);
    };
    addEventListener("dragenter", enter);
    addEventListener("dragleave", leave);
    addEventListener("dragover", over);
    addEventListener("drop", drop);
    return () => {
      removeEventListener("dragenter", enter);
      removeEventListener("dragleave", leave);
      removeEventListener("dragover", over);
      removeEventListener("drop", drop);
    };
  }, []);
  return dragging;
}

/**
 * Gambar yang ditempel dengan Ctrl+V (misalnya dari WhatsApp Web).
 * Tempelan di kotak teks diabaikan, supaya teks tetap bisa ditempel biasa.
 */
export function usePasteFiles(onFiles, accept = () => true) {
  const cb = useRef(onFiles);
  cb.current = onFiles;
  useEffect(() => {
    let n = 0;
    const paste = (e) => {
      if (e.target.matches?.("input,textarea,[contenteditable]")) return;
      const files = [];
      for (const it of e.clipboardData?.items || []) {
        if (it.kind !== "file") continue;
        const f = it.getAsFile();
        if (!f || !accept(f)) continue;
        const name = f.name && f.name !== "image.png" ? f.name : `Tempelan ${++n}.png`;
        files.push(new File([f], name, { type: f.type }));
      }
      if (files.length) {
        e.preventDefault();
        cb.current(files);
      }
    };
    document.addEventListener("paste", paste);
    return () => document.removeEventListener("paste", paste);
    // accept dianggap tetap
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * State yang diingat di localStorage (pengaturan yang tetap ada saat aplikasi dibuka lagi).
 * merge(saved): menggabungkan pengaturan tersimpan dengan bawaan; tanpa merge, digabung satu tingkat.
 */
export function useStoredState(key, initial, merge) {
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (merge) return merge(saved);
      return saved && typeof initial === "object" && !Array.isArray(initial) ? { ...initial, ...saved } : (saved ?? initial);
    } catch {
      return merge ? merge(null) : initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* penyimpanan penuh atau dimatikan: pengaturan tidak diingat */
    }
  }, [key, value]);
  return [value, setValue];
}

/** Memberi tahu aplikasi bahwa alat ini masih berisi pekerjaan (dipakai saat menutup aplikasi atau ganti bahasa). */
export function useHasWork(hasWork) {
  useEffect(() => {
    window.bnHasWork = () => hasWork;
  }, [hasWork]);
}

/** Nilai yang baru berubah setelah tidak diubah selama `ms` milidetik (untuk pratinjau yang berat). */
export function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Ukuran elemen di layar, ikut berubah saat jendela diubah ukurannya. */
export function useElementSize(ref) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ width: el.clientWidth, height: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}
