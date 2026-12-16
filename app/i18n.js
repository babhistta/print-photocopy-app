/* Terjemahan halaman (Indonesia -> Inggris).
 * Teks di halaman tetap ditulis dalam bahasa Indonesia. Kalau bahasa aplikasi Inggris, file ini menerjemahkan
 * setiap teks yang tampil (termasuk yang ditambahkan belakangan oleh JavaScript) dengan mencocokkan kalimat utuh.
 * Teks baru di halaman: tambahkan terjemahannya di EN (kalimat tetap) atau PAT (kalimat yang berisi angka/nama).
 * Kalimat yang tidak ada di kamus tetap tampil dalam bahasa Indonesia. */
(function () {
  'use strict';
  const lang = (() => {
    try { if (window.bn && bn.lang) return bn.lang; } catch (e) {}
    return 'id';
  })();
  const en = lang === 'en';
  // Di Mac tombol pintas memakai Command: "Ctrl+V" tampil sebagai "⌘V". Ctrl+Tab tetap.
  const MAC = /Mac/.test(navigator.platform);
  const keys = (s) => (MAC && s.includes('Ctrl+') ? s.replace(/Ctrl\+Shift\+(?!Tab)/g, '⇧⌘').replace(/Ctrl\+(?!Tab)/g, '⌘') : s);

  const EN = {
    // umum
    'Beranda': 'Home', 'Pas Foto': 'ID Photo', 'Polaroid': 'Polaroid', 'Cetak Foto': 'Photo Print',
    'Scan Dokumen': 'Scan Document', 'Edit PDF': 'Edit PDF', 'Layanan': 'Services',
    'Cetak': 'Print', 'Simpan PDF': 'Save PDF', 'Simpan JPG': 'Save JPG', 'Hapus': 'Delete', 'Batal': 'Cancel',
    'Selesai': 'Done', 'Tambah': 'Add', 'Kurangi': 'Decrease', 'Jumlah': 'Quantity', 'Nama file': 'File name',
    'Nama': 'Name', 'Otomatis': 'Auto', 'Asli': 'Original', 'Hitam putih': 'Black & white', 'Kecerahan': 'Brightness',
    'Kontras': 'Contrast', 'Resolusi': 'Resolution', 'Batas ukuran file': 'File size limit', 'Tanpa batas': 'No limit',
    'Ukuran kertas': 'Paper size', 'Tanda air': 'Watermark', 'Nomor halaman': 'Page numbers', 'Teks & tanda tangan': 'Text & signature',
    'Memproses...': 'Processing...', 'Memproses…': 'Processing…', 'Menyiapkan...': 'Preparing...', 'Menyiapkan cetak...': 'Preparing to print...',
    'Putar kiri': 'Rotate left', 'Putar kanan': 'Rotate right', 'Hasil': 'Result', 'Foto': 'Photo', 'Pilih foto': 'Choose photos',
    'Contoh: Hanya untuk pendaftaran BPJS': 'Example: For BPJS registration only', 'Stationery & Photocopy': 'Stationery & Photocopy',

    // bilah tab
    'Buka folder hasil (Ctrl+Shift+O)': 'Open output folder (Ctrl+Shift+O)', 'Folder hasil': 'Output folder', 'Sedang dibuka': 'Open',

    // Beranda
    'Mau mengerjakan apa?': 'What would you like to do?',
    'Pilih layanan. Semua bisa dipakai tanpa internet, dan hasil PDF/JPG langsung tersimpan di folder hasil.':
      'Choose a service. Everything works offline, and PDF/JPG results are saved straight to the output folder.',
    'pindah layanan': 'switch service', 'buka folder hasil': 'open output folder',
    'Pekerjaan di tiap layanan tetap tersimpan saat Anda pindah tab.': 'Work in each service is kept when you switch tabs.',
    'Template pas foto siap cetak di kertas 4R, A4, atau F4.': 'Print-ready ID photo templates on 4R, A4 or F4 paper.',
    'Ganti warna latar merah/biru': 'Red/blue background', 'Banyak ukuran dalam satu lembar': 'Several sizes on one sheet',
    'Template polaroid dengan bingkai dan tulisan tangan.': 'Polaroid templates with a frame and handwritten caption.',
    'Warna bingkai': 'Frame color', 'Tulisan di bawah foto': 'Caption under the photo',
    'Foto dokumen atau KTP dari HP jadi hasil scan yang rapi.': 'Turn phone photos of documents or ID cards into clean scans.',
    'Luruskan otomatis': 'Auto-straighten', 'KTP ukuran asli': 'ID card at actual size',
    'Alat PDF lengkap: gabung, pisah, kompres, dan lainnya.': 'Complete PDF tools: merge, split, compress and more.',
    'Gabung & pisah': 'Merge & split', 'Kompres': 'Compress', 'Gambar ↔ PDF': 'Image ↔ PDF',
    'Cetak foto ukuran 2R sampai 8R, disusun hemat kertas.': 'Print photos from 2R to 8R, arranged to save paper.',
    '2R–8R, kotak': '2R–8R, square', 'Penuh atau utuh': 'Fill or fit',

    // Pas Foto, Polaroid, Cetak Foto
    'Jenis cetakan': 'Print type', 'Klik atau seret foto ke sini, bisa banyak sekaligus': 'Click or drag photos here, several at once',
    'Atur foto': 'Adjust photo', 'Atur posisi foto, seret atau pakai tombol panah': 'Adjust the photo position: drag or use the arrow keys',
    'Saturasi': 'Saturation', 'Atur ulang': 'Reset', 'Warna latar': 'Background color', 'Batas tepi': 'Edge threshold',
    'Terapkan warna ini ke semua foto': 'Apply this color to all photos', 'Pesanan': 'Order', 'Kertas': 'Paper',
    'Portrait': 'Portrait', 'Horizontal': 'Landscape', 'Margin tepi (mm)': 'Edge margin (mm)', 'Jarak antar foto (mm)': 'Gap between photos (mm)',
    'Garis jalur potong sampai tepi kertas': 'Cutting guide lines to the paper edge', 'Garis tepi tiap foto': 'Outline around each photo',
    'Cetak tes margin printer': 'Print printer margin test', 'Supaya ukuran hasil cetak pas': 'Getting the printed size right',
    'Garis jalur potong dibuat sampai tepi kertas, jadi mudah diluruskan di pemotong kertas. Garis hanya terlihat di sela foto dan di margin, tidak menimpa foto.':
      'Cutting guide lines run to the paper edge, so they are easy to line up on a paper cutter. The lines only show between photos and in the margin, never over a photo.',
    'Sebelum memakai kertas foto, coba cetak sekali di HVS lalu ukur dengan penggaris. Foto 3×4 harus tepat 30 × 40 mm.':
      'Before using photo paper, print once on plain paper and measure with a ruler. A 3×4 photo must be exactly 30 × 40 mm.',
    '3,5×4,5 cm (paspor)': '3.5×4.5 cm (passport)', '5×5 cm (visa AS)': '5×5 cm (US visa)', 'Ukuran lain (mm)': 'Custom size (mm)',
    'Kotak (10×10 cm)': 'Square (10×10 cm)', 'Polaroid klasik (8,8×10,7 cm)': 'Classic Polaroid (8.8×10.7 cm)',
    'Putih': 'White', 'Krem': 'Cream', 'Hitam': 'Black', 'Merah muda': 'Pink', 'Biru muda': 'Light blue', 'Merah': 'Red', 'Biru': 'Blue',
    'Pesanan pas foto': 'ID photo order', 'Pesanan cetak foto': 'Photo print order', 'Pesanan polaroid': 'Polaroid order',
    'Tes margin printer': 'Printer margin test', 'Angka terkecil yang garisnya tercetak utuh': 'The smallest number whose line prints completely',
    'di keempat sisi = margin minimal printer.': "on all four sides = the printer's minimum margin.",
    'Isi angka itu di kolom Margin tepi.': 'Enter that number in Edge margin.',
    'Tekan Cetak, lalu lihat angka terkecil yang garisnya tercetak utuh di keempat sisi.':
      'Press Print, then find the smallest number whose line prints completely on all four sides.',
    'Selesai tes': 'Finish test',
    'Ada ukuran yang lebih besar dari area kertas. Pilih kertas lebih besar atau kecilkan margin.':
      'A size is larger than the paper area. Choose a bigger paper or reduce the margin.',
    'Belum ada foto': 'No photos yet', 'Belum ada foto.': 'No photos yet.',
    'Unggah foto di panel kiri, atau seret foto langsung ke halaman ini.': 'Upload photos in the left panel, or drag photos straight onto this page.',
    'Mode Utuh: foto dicetak utuh tanpa dipotong, sisa tepinya putih.': 'Fit mode: the whole photo is printed without cropping; the leftover edge is white.',
    'Seret untuk menggeser, gulir mouse untuk zoom. Garis oval membantu posisi wajah.': 'Drag to move, scroll the mouse to zoom. The oval guide helps position the face.',
    'Seret untuk menggeser, gulir mouse untuk zoom.': 'Drag to move, scroll the mouse to zoom.',
    'Belum dipesan': 'Not ordered yet', '+ Pesan': '+ Order', 'Ukuran cetak': 'Print size', 'Tulisan di bawah': 'Caption', 'Tulisan': 'Caption',
    'Ukuran pas foto': 'ID photo size', 'Lebar': 'Width', 'Tinggi': 'Height', 'Lebar mm': 'Width mm', 'Tinggi mm': 'Height mm',
    'Penuhi lembar': 'Fill sheet', '+ Tambah ukuran': '+ Add size', 'Penuh (dipotong pas)': 'Fill (cropped to fit)', 'Utuh (tidak dipotong)': 'Fit (not cropped)',
    'Ukuran untuk semua foto': 'Size for all photos', 'Terapkan': 'Apply',
    'Ukuran dan jumlah tiap foto diatur di daftar foto. Foto horizontal otomatis diputar bila itu menghemat kertas.':
      "Set each photo's size and quantity in the photo list. Landscape photos are rotated automatically when that saves paper.",
    'Jenis': 'Type', 'Warna lain': 'Other color', 'Tulisan tangan di bagian bawah': 'Handwritten caption at the bottom',
    'Warna latar lain': 'Other background color', 'Memisahkan orang dari latar…': 'Separating the person from the background…',
    'Periksa pinggir rambut dan bahu. Geser Batas tepi kalau masih ada sisa latar lama atau rambut ikut terpotong.':
      'Check the edges of the hair and shoulders. Move Edge threshold if some old background remains or hair gets cut off.',
    'Latar diganti otomatis. Hasil paling rapi kalau foto aslinya berlatar polos.':
      'The background is replaced automatically. Results are cleanest when the original photo has a plain background.',

    // Scan Dokumen
    'Atur dokumen': 'Adjust documents', 'Halaman & simpan': 'Pages & save', '+ Tambah foto': '+ Add photo',
    'Masukkan foto dokumen atau KTP': 'Add photos of documents or ID cards', 'Atur sudut': 'Adjust corners',
    'Cari sudut dokumen lagi secara otomatis': 'Find the document corners again automatically', 'Deteksi otomatis': 'Auto-detect',
    'Pakai seluruh foto tanpa dipotong': 'Use the whole photo without cropping', 'Seluruh foto': 'Whole photo',
    'Geser titik kuning ke sudut dokumen. Tarik tanda di tengah garis untuk menggeser satu sisi.':
      'Drag the yellow dots to the document corners. Drag the handle in the middle of a line to move one side.',
    'Putar ke kiri': 'Rotate left', 'Putar ke kanan': 'Rotate right', '↺ Putar kiri': '↺ Rotate left', 'Putar kanan ↻': 'Rotate right ↻',
    'Jenis dokumen': 'Document type', 'Tampilan hasil': 'Result look', 'Penyesuaian': 'Adjustments',
    'Klik dua kali untuk kembali ke 0': 'Double-click to reset to 0', 'Pertajam tulisan': 'Sharpen text',
    'Terapkan tampilan ini ke semua dokumen': 'Apply this look to all documents', 'Hapus dokumen ini': 'Delete this document',
    'Ukuran halaman': 'Page size', '150 dpi cukup untuk WhatsApp dan unggah online. 300 dpi untuk cetak.': '150 dpi is enough for WhatsApp and online uploads. 300 dpi for printing.',
    'Untuk formulir online yang membatasi ukuran file, misalnya maksimal 200 KB. Untuk JPG, batas berlaku per file.':
      'For online forms that limit file size, for example 200 KB at most. For JPG, the limit applies per file.',
    'Tanda air (opsional)': 'Watermark (optional)',
    'Teks tipis miring di atas dokumen, supaya salinan KTP tidak disalahgunakan.': 'Faint slanted text over the document, so ID card copies are not misused.',
    'KTP / Kartu': 'ID / Card', 'Paspor': 'Passport', 'Kartu': 'Card', 'Scan warna': 'Color scan', 'Cerah': 'Bright', 'Abu-abu': 'Grayscale',
    'Kertas jadi putih bersih, bayangan dan warna kekuningan hilang. Cocok untuk surat, ijazah, KK, akta.':
      'Paper becomes clean white; shadows and yellowish tints are removed. Good for letters, diplomas, family cards and certificates.',
    'Warna asli dibuat lebih terang dan jernih. Cocok untuk KTP dan kartu berwarna.': 'Original colors made brighter and clearer. Good for ID cards and colored cards.',
    'Seperti fotokopi abu-abu, latar putih bersih.': 'Like a grayscale photocopy, with a clean white background.',
    'Hitam putih tegas seperti fotokopi. Paling kecil ukuran filenya.': 'Crisp black and white like a photocopy. Smallest file size.',
    'Hanya diluruskan, warna tidak diubah.': 'Only straightened; colors are unchanged.',
    'Sesuai dokumen': 'Fit to document', 'Membaca foto...': 'Reading photos...', 'Pindah ke atas': 'Move up', 'Pindah ke bawah': 'Move down',
    'Belum ada dokumen. Tambahkan foto di langkah 1.': 'No documents yet. Add photos in step 1.',
    'Ukuran file tidak bisa dibuat sekecil batas yang dipilih. File disimpan dengan ukuran sekecil mungkin.':
      'The file cannot be made as small as the selected limit. It was saved as small as possible.',
    'Membuat PDF...': 'Creating PDF...', 'Membuat JPG...': 'Creating JPG...',

    // Edit PDF
    '+ Tambah PDF / gambar': '+ Add PDF / image', 'Kosongkan': 'Clear', 'Alat PDF': 'PDF tools',
    'Masukkan file PDF atau gambar': 'Add PDF files or images', 'Pilih file': 'Choose files', 'Nama file hasil': 'Output file name',
    'Atur': 'Arrange', 'Ubah': 'Convert', 'Gabung PDF': 'Merge PDF', 'Satukan beberapa PDF': 'Combine several PDFs', 'Gabung & simpan': 'Merge & save',
    'Pisah PDF': 'Split PDF', 'Ambil halaman jadi file sendiri': 'Extract pages into separate files', 'Pisah & simpan': 'Split & save',
    'Atur halaman': 'Organize pages', 'Urutkan, putar, hapus': 'Reorder, rotate, delete', 'Kompres PDF': 'Compress PDF',
    'Perkecil ukuran file': 'Reduce file size', 'Kompres & simpan': 'Compress & save', 'Gambar ke PDF': 'Image to PDF',
    'JPG/PNG jadi PDF': 'JPG/PNG to PDF', 'Buat PDF': 'Create PDF', 'PDF ke JPG': 'PDF to JPG', 'Tiap halaman jadi gambar': 'Each page as an image',
    'Beri nomor di tiap halaman': 'Number every page', 'Tambah nomor & simpan': 'Add numbers & save', 'Teks tipis di atas halaman': 'Faint text over the page',
    'Tambah tanda air & simpan': 'Add watermark & save', 'Tulis, tempel tanda tangan': 'Write, add a signature',
    'Urutan halaman mengikuti susunan di tengah. Tarik kartu halaman untuk memindah, atau urutkan per file di atas.':
      'Pages follow the order in the middle. Drag page cards to move them, or reorder by file above.',
    'Pilih cara memisah. Nomor halaman mengikuti susunan di tengah.': 'Choose how to split. Page numbers follow the order in the middle.',
    'Tarik halaman untuk mengubah urutan. Pakai tombol ⟲ ⟳ untuk memutar dan ✕ untuk menghapus.': 'Drag pages to change the order. Use ⟲ ⟳ to rotate and ✕ to delete.',
    'Halaman diubah jadi gambar dengan resolusi lebih kecil. Teks di hasil kompres tidak bisa disalin lagi.':
      'Pages are turned into lower-resolution images. Text in the compressed result can no longer be copied.',
    'Gambar ditaruh satu per halaman. Atur ukuran kertas dan margin di bawah.': 'One image per page. Set the paper size and margin below.',
    'Setiap halaman disimpan sebagai file JPG.': 'Each page is saved as a JPG file.',
    'Pratinjau nomor tampil di halaman tengah.': 'A preview of the numbers shows on the pages in the middle.',
    'Contoh: "Hanya untuk pendaftaran BPJS". Pratinjau tampil di halaman tengah.': 'Example: "For BPJS registration only". A preview shows on the pages in the middle.',
    'Klik tombol ✎ di halaman untuk menambah teks, tanggal, atau tanda tangan.': 'Click the ✎ button on a page to add text, a date or a signature.',
    'PDF terkunci': 'Locked PDF', 'Kata sandi salah.': 'Wrong password.', 'Kata sandi': 'Password', 'Lewati file ini': 'Skip this file', 'Buka': 'Open',
    'Membaca file...': 'Reading files...', 'Format gambar tidak didukung': 'Image format not supported', 'Perhatian': 'Notice', 'Oke': 'OK',
    'Pindah ke depan': 'Move earlier', 'Pindah ke belakang': 'Move later', 'Buang file ini': 'Remove this file',
    'halaman': 'pages', 'halaman ·': 'pages ·', 'dipilih': 'selected', 'Pilih semua': 'Select all', 'Batal pilih': 'Deselect',
    'Hapus yang dipilih': 'Delete selected', 'Putar yang dipilih ⟳': 'Rotate selected ⟳', 'Balik urutan': 'Reverse order',
    '+ Halaman kosong A4': '+ Blank A4 page', 'Halaman kosong': 'Blank page', 'diedit': 'edited',
    'Tambah teks / tanda tangan': 'Add text / signature', 'Hapus halaman': 'Delete page',
    'Cara memisah': 'How to split', 'Setiap halaman jadi 1 file': 'Each page as 1 file', 'Menurut rentang halaman': 'By page range',
    'Halaman yang dipilih jadi 1 file': 'Selected pages as 1 file', 'Rentang': 'Range', 'contoh: 1-3, 4, 5-8': 'e.g. 1-3, 4, 5-8',
    'Tiap rentang dipisah koma jadi 1 file.': 'Each comma-separated range becomes 1 file.',
    'Tingkat kompres': 'Compression level', 'Ringan': 'Light', 'Sedang': 'Medium', 'Kuat': 'Strong',
    'Ringan: tetap tajam untuk dicetak. Kuat: file paling kecil, untuk dikirim lewat WhatsApp atau unggah formulir.':
      'Light: stays sharp for printing. Strong: smallest file, for sending over WhatsApp or uploading to forms.',
    'Hitam putih (lebih kecil)': 'Black & white (smaller)', 'Ukuran kertas untuk gambar': 'Paper size for images', 'Sesuai gambar': 'Fit to image',
    'Arah kertas': 'Orientation', 'Tegak': 'Portrait', 'Mendatar': 'Landscape', 'Margin': 'Margin', 'Tanpa': 'None',
    'Pengaturan ini berlaku untuk semua halaman gambar, juga saat menggabung atau mencetak.': 'These settings apply to all image pages, also when merging or printing.',
    '150 dpi cukup untuk WhatsApp. 300 dpi untuk dicetak ulang.': '150 dpi is enough for WhatsApp. 300 dpi for reprinting.',
    'Hanya halaman yang dipilih': 'Selected pages only', 'Posisi': 'Position', 'Format': 'Format', 'Mulai dari nomor': 'Start at number',
    'Ukuran huruf': 'Font size', 'Halaman pertama (sampul) tanpa nomor': 'No number on the first page (cover)', 'Teks tanda air': 'Watermark text',
    'Ketebalan': 'Opacity', 'Arah': 'Direction', 'Miring': 'Diagonal', 'Datar': 'Horizontal', 'Warna': 'Color',
    'Tambahkan dua file PDF atau lebih. Gambar juga bisa ikut digabung.': 'Add two or more PDF files. Images can be merged too.',
    'Menyusun PDF...': 'Assembling PDF...', 'Menyusun halaman...': 'Assembling pages...',
    'Isi rentang halaman, contoh: 1-3, 5': 'Enter a page range, e.g. 1-3, 5',
    'Belum ada halaman yang dipilih. Centang halaman di pojok kiri atas kartu.': 'No pages selected. Tick pages in the top-left corner of the card.',
    'Belum ada halaman yang dipilih.': 'No pages selected.', 'Isi dulu teks tanda air.': 'Enter the watermark text first.',
    'Batas ukuran tidak tercapai; ini ukuran sekecil mungkin.': 'Size limit not reached; this is the smallest possible size.',
    '+ Teks': '+ Text', '+ Tanggal': '+ Date', '✍ Tanda tangan': '✍ Signature', '🖼 Gambar': '🖼 Image',
    'Bagian putih gambar tanda tangan/stempel jadi tembus pandang': 'White areas of a signature/stamp image become transparent',
    'Latar putih gambar dibuang': 'Remove white image background',
    'Seret kotak biru untuk memindah. Klik teks untuk mengetik. Tarik pojok kanan bawah untuk mengubah ukuran gambar.':
      'Drag the blue box to move. Click text to type. Drag the bottom-right corner to resize an image.',
    '⠿ geser': '⠿ move', 'Gambar tanda tangan': 'Draw signature', 'Tanda tangan dengan mouse atau pena di kotak putih.': 'Sign with the mouse or a pen in the white box.',
    'Ulangi': 'Clear', 'Pakai': 'Use', 'Ketik di sini': 'Type here', 'hasil': 'result',
  };

  // Kalimat utuh yang berisi tanda tebal atau baris baru (dicocokkan dengan isi HTML elemennya).
  const HTML = {
    'Di jendela cetak, pilih <b>Skala 100%</b> (atau "Ukuran sebenarnya"), <b>Margin: Tidak ada</b>, dan matikan <b>Header dan footer</b>.':
      'In the print window, choose <b>Scale 100%</b> (or "Actual size"), <b>Margins: None</b>, and turn off <b>Headers and footers</b>.',
    'Ukuran kertas di jendela cetak dan di pengaturan printer harus sama dengan pilihan di sini. Untuk 4R pilih <b>4 x 6 in (10 x 15 cm)</b>. Untuk kertas foto pilih jenis Photo/Glossy dan kualitas tinggi.':
      'The paper size in the print window and in the printer settings must match the choice here. For 4R choose <b>4 x 6 in (10 x 15 cm)</b>. For photo paper choose the Photo/Glossy type and high quality.',
    '<b>Margin setipis mungkin:</b> tekan "Cetak tes margin printer" sekali untuk tiap ukuran kertas. Angka terkecil yang garisnya tercetak utuh di keempat sisi adalah margin minimal printer, isi angka itu di Margin tepi. Pakai 0 mm hanya kalau mode tanpa tepi (borderless) di driver printer aktif.':
      '<b>Thinnest possible margin:</b> press "Print printer margin test" once for each paper size. The smallest number whose line prints completely on all four sides is the printer\'s minimum margin; enter that number in Edge margin. Use 0 mm only if borderless mode is on in the printer driver.',
    '<b>Ganti warna latar pas foto:</b> pilih Merah, Biru, atau Putih di bagian Atur foto. Hasil paling rapi kalau foto aslinya berlatar polos. Kalau di pinggir rambut masih ada sisa latar lama, geser <b>Batas tepi</b> ke kanan; kalau rambut ikut terpotong, geser ke kiri.':
      '<b>Change the ID photo background:</b> choose Red, Blue or White under Adjust photo. Results are cleanest when the original photo has a plain background. If some old background remains around the hair, move <b>Edge threshold</b> to the right; if hair gets cut off, move it to the left.',
    'Tarik foto ke sini, tekan <b style="font-size:14px">Ctrl+V</b> untuk menempel foto dari WhatsApp Web,<br>atau klik tombol di bawah. Bisa banyak foto sekaligus.':
      'Drag photos here, press <b style="font-size:14px">Ctrl+V</b> to paste a photo from WhatsApp Web,<br>or click the button below. You can add several photos at once.',
    'Ukuran ini dipakai saat dicetak. KTP, SIM, NPWP, kartu ATM dan kartu pelajar pakai <b>KTP / Kartu</b> (85,6 × 54 mm).':
      'This size is used when printing. ID cards, driving licences, tax cards, ATM cards and student cards use <b>ID / Card</b> (85.6 × 54 mm).',
    'Di A4/F4, kartu dicetak ukuran asli dan disusun berurutan, jadi KTP depan dan belakang masuk satu lembar seperti fotokopi KTP. Pilih <b>Sesuai dokumen</b> kalau butuh file KTP saja untuk diunggah.':
      'On A4/F4, cards are printed at actual size and placed one after another, so the front and back of an ID card fit on one sheet, like an ID photocopy. Choose <b>Fit to document</b> if you only need the ID card file for uploading.',
    'Saat mencetak, pilih <b>Skala 100%</b> (atau Actual size) dan <b>Margin: Tidak ada</b> supaya ukuran KTP tetap asli.':
      'When printing, choose <b>Scale 100%</b> (or Actual size) and <b>Margins: None</b> so the ID card stays at actual size.',
    'Tarik file ke sini, tekan <b style="font-size:14px">Ctrl+V</b> untuk menempel gambar, atau klik tombol di bawah.<br>Bisa banyak file sekaligus.':
      'Drag files here, press <b style="font-size:14px">Ctrl+V</b> to paste an image, or click the button below.<br>You can add several files at once.',
    'Di jendela edit: <b>Teks</b> untuk menulis, <b>Tanggal</b> untuk tanggal hari ini, <b>Tanda tangan</b> untuk menggambar tanda tangan dengan mouse, dan <b>Gambar</b> untuk menempel foto tanda tangan atau stempel.':
      "In the edit window: <b>Text</b> to write, <b>Date</b> for today's date, <b>Signature</b> to draw a signature with the mouse, and <b>Image</b> to add a photo of a signature or stamp.",
  };

  const pl = (n, one, many) => (+n === 1 ? one : many);
  const dec = (s) => s.replace(/(\d),(\d)/g, '$1.$2');
  const sub = (s) => { const r = look(s); return r == null ? dec(s) : r; };
  const FAIL = { 'membuat PDF': 'Could not create the PDF', 'membuat JPG': 'Could not create the JPG', 'menyiapkan cetak': 'Could not prepare printing' };
  const STEP = {
    'Memproses foto': 'Processing photo', 'Membuat file': 'Creating file', 'Mengompres halaman': 'Compressing page',
    'Membuat JPG': 'Creating JPG', 'Menyiapkan halaman': 'Preparing page', 'Menyusun halaman': 'Assembling page',
  };

  // Kalimat yang berisi angka atau nama. Fungsi mengembalikan null kalau bagian dalamnya tidak dikenal.
  const PAT = [
    [/^(\d+)\. (.+)$/, (n, s) => { const r = look(s); return r == null ? null : `${n}. ${r}`; }],
    [/^(.+?) (\d+) dari (\d+)(\.\.\.|…)$/, (a, n, m, e) => (STEP[a] ? `${STEP[a]} ${n} of ${m}${e}` : null)],
    [/^Lembar (\d+) dari (\d+)$/, (n, m) => `Sheet ${n} of ${m}`],
    [/^Halaman (\d+) dari (\d+)$/, (n, m) => `Page ${n} of ${m}`],
    [/^Halaman (\d+)$/, (n) => `Page ${n}`],
    [/^Halaman (\d+) · (.+) · (\d+) dokumen$/, (n, p, c) => `Page ${n} · ${sub(p)} · ${c} ${pl(c, 'document', 'documents')}`],
    [/^Dipakai di (\d+) ukuran$/, (n) => `Used in ${n} ${pl(n, 'size', 'sizes')}`],
    [/^Atur foto (\d+)$/, (n) => `Adjust photo ${n}`],
    [/^Isi cepat untuk foto (\d+):$/, (n) => `Quick fill for photo ${n}:`],
    [/^Foto (\d+)$/, (n) => `Photo ${n}`],
    [/^Pilih foto (\d+)$/, (n) => `Select photo ${n}`],
    [/^Hapus foto (\d+)$/, (n) => `Delete photo ${n}`],
    [/^Tes margin (\S+)$/, (p) => `Margin test ${p}`],
    [/^Kosongkan untuk memakai: (.+)$/, (s) => `Leave empty to use: ${s}`],
    [/^(\S+) isi (\d+)$/, (s, n) => `${s}, ${n} pcs`],
    [/^Gagal memproses foto\.\s*(.*)$/, (m) => `Could not process the photo. ${m}`.trim()],
    [/^(.+?) · ukuran cetak (.+?) mm( \(ukuran perkiraan.*\))?$/, (t, s, est) =>
      `${sub(t)} · print size ${dec(s)} mm` + (est ? ' (estimated; choose the document type so the print size is exact)' : '')],
    [/^(\S+) mendatar$/, (p) => `${p} landscape`],
    [/^Hasil: (\d+) halaman\.$/, (n) => `Result: ${n} ${pl(n, 'page', 'pages')}.`],
    [/^PDF tersimpan \((.+), (\d+) halaman\)$/, (s, n) => `PDF saved (${dec(s)}, ${n} ${pl(n, 'page', 'pages')})`],
    [/^(\d+) file JPG tersimpan \((.*)\)$/, (n, s) => `${n} JPG ${pl(n, 'file', 'files')} saved (${dec(s)})`],
    [/^Gagal (membuat PDF|membuat JPG|menyiapkan cetak): (.*)$/, (k, m) => `${FAIL[k]}: ${m}`],
    [/^Foto "(.*)" tidak bisa dibuka\. .*$/, (f) => `Photo "${f}" could not be opened. HEIC photos from iPhone are not supported yet; ask for it to be sent again as JPG.`],
    [/^Dokumen (\d+)$/, (n) => `Document ${n}`],
    [/^Tempelan (\d+)(\.png)?$/, (n, x) => `Pasted ${n}${x || ''}`],
    [/^(\d+) hlm · (.+?)( · terkunci)?$/, (n, s, l) => `${n} p. · ${dec(s)}${l ? ' · locked' : ''}`],
    [/^(.*) · hlm (\d+)$/, (s, n) => `${s} · p. ${n}`],
    [/^Pilih halaman (\d+)$/, (n) => `Select page ${n}`],
    [/^Centang halaman di pojok kiri atas kartu\. Sekarang (\d+) dipilih\.$/, (n) => `Tick pages in the top-left corner of the card. ${n} selected now.`],
    [/^(.+) terkunci atau rusak, jadi halamannya disalin sebagai gambar\.$/, (s) => `${s}: locked or damaged, so the pages were copied as images.`],
    [/^(.+) dilindungi kata sandi\.$/, (s) => `${s} is password protected.`],
    [/^File "(.*)" tidak bisa dibuka\.$/, (f) => `File "${f}" could not be opened.`],
    [/^Maksimal (.+)$/, (s) => `At most ${s}`],
    [/^Warna (#\w+)$/, (c) => `Color ${c}`],
    [/^Tinta (#\w+)$/, (c) => `Ink ${c}`],
    [/^Edit halaman (\d+)$/, (n) => `Edit page ${n}`],
    [/^"(.*)" bukan rentang yang benar$/, (s) => `"${s}" is not a valid range`],
    [/^Rentang (\S+) di luar jumlah halaman \((\S+)\)$/, (r, a) => `Range ${r} is outside the page count (${a})`],
    [/^(\d+) file (PDF|JPG) dibuat\.$/, (n, k) => `${n} ${k} ${pl(n, 'file', 'files')} created.`],
    [/^PDF ini sudah kecil \((.+)\)\. Hasil kompres tidak lebih kecil, jadi yang disimpan PDF tanpa kompres\.$/,
      (s) => `This PDF is already small (${dec(s)}). Compressing did not make it smaller, so the original PDF was saved.`],
    [/^\((\d+)% lebih kecil\)\.$/, (n) => `(${n}% smaller).`],
    [/^PDF (\d+) halaman disimpan \((.+)\)\.$/, (n, s) => `PDF with ${n} ${pl(n, 'page', 'pages')} saved (${dec(s)}).`],
  ];

  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  function look(k) {
    if (Object.prototype.hasOwnProperty.call(EN, k)) return EN[k];
    for (const [re, f] of PAT) {
      const m = k.match(re);
      if (m) { const r = f(...m.slice(1)); if (r != null) return r; }
    }
    if (/\d,\d/.test(k) && /cm|mm|KB|MB|×/.test(k)) return dec(k);
    return null;
  }
  function tr(s) {
    if (!en) return s;
    const k = norm(s);
    if (!k) return s;
    const r = look(k);
    return r == null ? s : s.match(/^\s*/)[0] + r + s.match(/\s*$/)[0];
  }
  function t(s) {
    if (s == null) return s;
    return keys(tr(String(s)));
  }

  window.I18N = { lang, t, locale: en ? 'en-GB' : 'id-ID' };
  if (!en && !MAC) return;

  if (en) {
    document.documentElement.lang = 'en';
    const A = window.alert.bind(window), C = window.confirm.bind(window);
    window.alert = (m) => A(t(m));
    window.confirm = (m) => C(t(m));
  }

  /* ---------- menerjemahkan isi halaman ---------- */
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'TITLE', 'NOSCRIPT']);
  const INLINE = new Set(['B', 'BR', 'SMALL', 'I', 'EM', 'STRONG', 'KBD']);
  const ATTRS = ['title', 'aria-label', 'placeholder'];
  const skip = (el) => !el || SKIP.has(el.tagName) || el.isContentEditable || el.getAttribute('translate') === 'no';
  function text(n) {
    if (skip(n.parentElement)) return;
    const v = t(n.data);
    if (v !== n.data) n.data = v;
  }
  function attrs(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (v) { const r = t(v); if (r !== v) el.setAttribute(a, r); }
    }
  }
  function block(el) {
    if (!en || !el.firstElementChild) return;
    for (const c of el.children) if (!INLINE.has(c.tagName)) return;
    const k = norm(el.innerHTML);
    if (Object.prototype.hasOwnProperty.call(HTML, k)) el.innerHTML = HTML[k];
  }
  function walk(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1 || skip(root)) return;
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (skip(el)) continue;
      attrs(el);
      block(el);
    }
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode()); ) text(n);
  }
  // Selama halaman masih dimuat, perubahan dikumpulkan lalu diterjemahkan sekaligus (supaya kalimat ber-<b> utuh).
  const mo = new MutationObserver((ms) => {
    if (document.readyState === 'loading') return;
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') text(m.target);
      else if (m.type === 'attributes' && m.target.nodeType === 1) attrs(m.target);
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  document.addEventListener('DOMContentLoaded', () => walk(document.body));
})();
