# Bernice Cetak & Scan

Aplikasi Windows dan Mac untuk toko Bernice Stationery & Photocopy. Saat dibuka, aplikasi menampilkan **Beranda** untuk memilih layanan.
Setiap layanan punya tab sendiri di bagian atas:

| Tab | Isi |
|---|---|
| **Pas Foto** | Template pas foto 2×3, 3×4, 4×6 di kertas 4R/A4/F4, dan **ganti warna latar** (merah, biru, putih, atau warna lain) |
| **Polaroid** | Template polaroid Instax Mini/Square/Wide dengan bingkai dan tulisan |
| **Cetak Foto** | Foto 2R sampai 8R, disusun hemat kertas |
| **Scan Dokumen** | Foto dokumen/KTP dari HP jadi hasil scan (PDF/JPG) |
| **Edit PDF** | Gabung, pisah, atur halaman (urutkan/putar/hapus), kompres, gambar ke PDF, PDF ke JPG, nomor halaman, tanda air, serta teks & tanda tangan |

Semua berjalan tanpa internet, termasuk pemisah latar pas foto (model MediaPipe dibawa di dalam aplikasi).

## Memasang

**Unduh installer:** [GitHub Releases](https://github.com/babhistta/print-photocopy-app/releases/latest).

Jalankan `Bernice-Cetak-Scan-Setup-1.3.0.exe` (bisa juga dibuat sendiri dengan `npm run dist`, hasilnya ada di folder `dist`). Installer membuat shortcut di Desktop dan Start Menu.
File installer tidak disimpan di repo ini karena ukurannya di atas batas 100 MB GitHub.

Kalau muncul pesan **"This app can't run on your PC"**, berarti Windows-nya 32-bit (cek di **Settings > System > About > System type**).
Pakai `Bernice-Cetak-Scan-Setup-1.3.0-32bit.exe` (dibuat dengan `npm run dist:32`). Installer 32-bit memakai Electron 43,
karena Electron 44 ke atas tidak lagi mendukung Windows 32-bit.
Windows mungkin menampilkan peringatan "Windows melindungi PC Anda" karena aplikasi belum ditandatangani.
Klik **Info selengkapnya**, lalu **Tetap jalankan**.

### Mac

Unduh `Bernice-Cetak-Scan-1.3.0-mac-arm64.dmg` untuk Mac Apple Silicon (M1, M2, M3, dan seterusnya), atau
`Bernice-Cetak-Scan-1.3.0-mac-x64.dmg` untuk Mac Intel (cek di menu Apple > **Tentang Mac Ini**). Buka file DMG, lalu seret aplikasi ke folder **Applications**.

Aplikasi belum ditandatangani Apple, jadi saat pertama dibuka macOS menolaknya. Buka **Pengaturan Sistem > Privasi & Keamanan**,
gulir ke bawah, klik **Tetap Buka** di samping nama aplikasi, lalu buka aplikasinya lagi. Ini cukup sekali.

Bedanya dengan Windows: tombol pintas memakai ⌘ (misalnya ⌘1 … ⌘5, ⌘V, ⇧⌘O), dan **jenis kertas serta kualitas cetak** dipilih di dialog cetak
macOS (klik **Pakai dialog macOS**, bagian **Media & Kualitas**), karena macOS tidak menyimpan pengaturan itu di printer.

## Cara pakai

| Tombol | Fungsi |
|---|---|
| Tab di atas, `Ctrl+1` … `Ctrl+5`, `Ctrl+Tab` | Pindah layanan. Pekerjaan di layanan lain tetap tersimpan. |
| Logo Bernice / `Alt+Home` | Kembali ke Beranda. |
| Simpan PDF / Simpan JPG | File langsung tersimpan di folder **Downloads\Bernice**. Tidak pernah menimpa file lama. |
| Cetak | Membuka panel cetak aplikasi (lihat di bawah). |
| Menu **Berkas > Ganti folder simpan…** | Mengganti folder hasil. |
| Menu **Tampilan > Tema** | Terang, Gelap, atau Ikuti Windows. Berlaku langsung. |
| Menu **Tampilan > Bahasa / Language** | Bahasa Indonesia atau English. Layanan dimuat ulang; kalau masih ada pekerjaan, aplikasi bertanya dulu. |
| `Ctrl+Shift+O` / tombol **Folder hasil** | Membuka folder hasil. |

### Mencetak di kertas yang benar

Panel cetak mengirim **ukuran kertas** yang dipilih di aplikasi (misalnya 4R atau A4) langsung ke printer, dan memeriksa
apakah driver printer punya ukuran itu:

- ✓ hijau: printer punya ukuran kertasnya. Pasang kertas itu di printer.
- ⚠ kuning: driver printer tidak punya ukuran itu. Tambahkan ukuran kustom di pengaturan printer, atau ganti ukuran kertas di aplikasi.
  Kalau diteruskan, Windows memakai kertas bawaan printer dan hasil bisa bergeser.

**Jenis kertas** (HVS atau kertas foto glossy) dan **kualitas cetak** tidak bisa dikirim oleh aplikasi mana pun lewat Windows. Keduanya diatur di
driver printer. Klik **Buka pengaturan printer…** di panel cetak, pilih jenis kertas, lalu simpan; pilihan itu dipakai untuk cetakan berikutnya.
Aplikasi mengingat printer terakhir untuk tiap layanan. Tips: pasang printer yang sama dua kali di Windows (misalnya "Epson - Foto" dengan
Photo Paper + kualitas tinggi, dan "Epson - HVS" dengan Plain Paper). Setelah itu Pas Foto dan Polaroid otomatis memakai printer "Foto", dan Scan Dokumen
memakai printer "HVS".

Tombol **Pakai dialog Windows** membuka jendela cetak bawaan Windows kalau perlu pengaturan lain.

## Membuat installer

```powershell
npm install
npm run dist
```

`npm run dist` membangun halaman React dulu (`vite build`), lalu membuat installer.
`npm install` juga menyalin data pdf.js dan MediaPipe ke `src/public/vendor`, lalu mengunduh model pemisah latar sekali
(butuh internet saat build saja). Hasilnya ada di folder `dist`. Kalau build gagal dengan pesan `could not open file ... .nsh`, pindahkan
folder proyek ke alamat yang lebih pendek (misalnya `C:\bernice-app`), karena NSIS tidak bisa membaca path yang terlalu panjang.

Installer Mac dibuat di Mac dengan `npm run dist:mac`. Hasilnya dua file DMG (Apple Silicon dan Intel) di folder `dist`.

Untuk mencoba tanpa membuat installer: `npm start` (membangun halaman lalu membuka aplikasi).
Saat sedang mengubah kode, jalankan `npm run dev` di satu terminal (halaman dibangun ulang setiap file disimpan)
dan `npm run app` di terminal lain; tekan Ctrl+R (⌘R di Mac) di aplikasi untuk memuat ulang halaman.
`npm run format` merapikan penulisan kode di `src` (Prettier).

## Isi proyek

Tampilan aplikasi dibuat dengan **React**. Kode sumbernya ada di folder `src`, lalu `npm run build` (Vite) mengubahnya
menjadi halaman biasa di folder `app` yang dimuat Electron. Folder `app` adalah hasil build: jangan diubah langsung,
karena akan tertimpa saat build berikutnya.

- `main.js`: jendela, tab layanan, menu, penyimpanan file, cetak (ukuran kertas, printer, pengaturan printer)
- `preload.js`: panel cetak dan pemberitahuan "file tersimpan" yang ditambahkan ke halaman
- `src/shell/`: bilah tab di atas
- `src/home/`: Beranda (daftar layanan ada di `src/home/services.js`)
- `src/shared/`: bagian yang dipakai bersama
  - `i18n.js`: bahasa. Teks ditulis dua bahasa langsung di komponen: `L("Teks Indonesia", "English text")`
  - `hooks.js`: tarik-lepas file, tempel Ctrl+V, pengaturan yang diingat
  - `components/`: logo, ikon, tombol pilihan, "Memproses...", halaman cetak
  - `lib/`: simpan file, kanvas, membuat PDF dari JPG
- `src/tools/photo/`: kerangka bersama Pas Foto, Polaroid dan Cetak Foto
  (`PhotoTool.jsx`, daftar foto, atur foto, kertas, pratinjau lembar, ganti warna latar)
- `src/tools/pas/`, `src/tools/pol/`, `src/tools/foto/`: bagian khusus tiap alat. `tool.jsx` menjelaskan ukuran,
  pesanan dan isian alat itu; `...OrderPanel.jsx` adalah panel "Pesanan", `...PhotoControls.jsx` isian di tiap foto
- `src/tools/scan/`: Scan Dokumen (`ScanApp.jsx`, komponen di `components/`, pengolahan gambar di `lib/`)
- `src/tools/pdf/`: Edit PDF (`PdfApp.jsx`, komponen di `components/`, pengaturan tiap alat di `components/options/`,
  penyusunan PDF di `lib/`)
- `src/*.html`, `src/tools/*.html`: halaman pembuka tiap bagian (hanya memuat `main.jsx`-nya)
- `src/public/`: file yang disalin apa adanya (ikon, data pdf.js dan MediaPipe)
- `vite.config.mjs`: daftar halaman yang dibangun
- `build/vendor.js`: menyalin data pustaka ke `src/public/vendor` (`npm run vendor`)
- `build/make-icon.js`: membuat ikon dari `build/icon.svg` (`npm run icon`)
