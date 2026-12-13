# Bernice Cetak & Scan

Aplikasi Windows yang menggabungkan dua alat toko Bernice Stationery & Photocopy:

- **Cetak Foto**: pas foto, cetak foto, polaroid
- **Scan Dokumen**: foto dokumen/KTP jadi hasil scan (PDF/JPG)

## Memasang

Jalankan `Bernice-Cetak-Scan-Setup-1.0.0.exe` (hasil `npm run dist`, ada di folder `dist`). Installer membuat shortcut di Desktop dan Start Menu.
File installer tidak disimpan di repo ini karena ukurannya di atas batas 100 MB GitHub. Untuk membagikannya, unggah lewat GitHub Releases.
Windows mungkin menampilkan peringatan "Windows melindungi PC Anda" karena aplikasi belum ditandatangani.
Klik **Info selengkapnya**, lalu **Tetap jalankan**.

## Cara pakai

| Tombol | Fungsi |
|---|---|
| Tombol di header (Cetak Foto / Scan Dokumen), `Ctrl+1` / `Ctrl+2`, `Ctrl+Tab` | Pindah alat. Pekerjaan di alat lain tetap tersimpan. |
| Simpan PDF / Simpan JPG | File langsung tersimpan di folder **Downloads\Bernice**. Tidak pernah menimpa file lama. |
| Cetak | Membuka dialog cetak Windows. Pilih ukuran kertas yang sama dengan di aplikasi. |
| Menu **Berkas > Ganti folder simpan…** | Mengganti folder hasil. |
| `Ctrl+Shift+O` | Membuka folder hasil. |

Aplikasi tidak butuh internet. Font sudah dibawa di dalam aplikasi.

## Mengganti alat dengan versi HTML baru

1. Timpa `app/tools/cetak-foto.html` atau `app/tools/scan-dokumen.html` dengan file baru (nama file harus tetap sama).
2. Naikkan `version` di `package.json` (misalnya 1.0.1).
3. Buat installer baru:

```powershell
npm install
npm run dist
```

Hasilnya ada di folder `dist`. Kalau build gagal dengan pesan `could not open file ... .nsh`, pindahkan folder proyek ke alamat
yang lebih pendek (misalnya `C:\bernice-app`), karena NSIS tidak bisa membaca path yang terlalu panjang.

Untuk mencoba tanpa membuat installer: `npm start`.

## Isi proyek

- `main.js`: jendela aplikasi, menu, penyimpanan file, cetak
- `preload.js`: tombol pindah alat dan pemberitahuan "file tersimpan" yang ditambahkan ke halaman
- `app/tools/`: dua file HTML asli (tidak diubah)
- `app/fonts/`: salinan lokal font Google
- `build/make-icon.js`: membuat ikon dari logo (`npm run icon`)
