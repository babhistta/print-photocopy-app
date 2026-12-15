// Membuat installer 32-bit (ia32) untuk Windows 10/11 32-bit.
// Installer 64-bit tetap dibuat dengan `npm run dist`; yang ini terpisah supaya ukurannya tidak dobel.
// Electron 44 ke atas tidak lagi menyediakan versi Windows 32-bit, jadi installer ini memakai Electron 43
// (versi terakhir yang masih ada 32-bit-nya). Fitur aplikasinya sama.
const { build, Platform, Arch } = require("electron-builder");
const pkg = require("../package.json");

build({
  targets: Platform.WINDOWS.createTarget("nsis", Arch.ia32),
  config: {
    ...pkg.build,
    electronVersion: "43.9.2",
    nsis: { ...pkg.build.nsis, artifactName: "Bernice-Cetak-Scan-Setup-${version}-32bit.${ext}" },
  },
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
