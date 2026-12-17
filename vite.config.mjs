// Vite membangun halaman React di folder src menjadi file biasa di folder app,
// yang lalu dimuat Electron lewat app://bernice/...
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const src = fileURLToPath(new URL("./src", import.meta.url));
const out = fileURLToPath(new URL("./app", import.meta.url));

// Satu halaman HTML untuk tiap bagian aplikasi. Tiap tab di aplikasi memuat halamannya sendiri.
const pages = ["shell", "home", "tools/pas", "tools/pol", "tools/foto", "tools/scan", "tools/pdf"];

export default defineConfig({
  root: src,
  base: "/",
  publicDir: `${src}/public`,
  plugins: [react()],
  build: {
    outDir: out,
    emptyOutDir: true,
    target: "esnext",
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, `${src}/${p}.html`])),
    },
  },
});
