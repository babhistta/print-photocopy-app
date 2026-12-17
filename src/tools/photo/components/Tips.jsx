// "Supaya ukuran hasil cetak pas": petunjuk pengaturan printer.
import { L } from "../../../shared/i18n.js";

/** extra = petunjuk tambahan khusus alat (misalnya ganti warna latar untuk pas foto) */
export default function Tips({ extra }) {
  return (
    <details className="tips">
      <summary>{L("Supaya ukuran hasil cetak pas", "Getting the printed size exactly right")}</summary>
      <ol>
        <li>
          {L(
            <>
              Di jendela cetak, pilih <b>Skala 100%</b> (atau &quot;Ukuran sebenarnya&quot;), <b>Margin: Tidak ada</b>, dan
              matikan <b>Header dan footer</b>.
            </>,
            <>
              In the print window, choose <b>Scale 100%</b> (or &quot;Actual size&quot;), <b>Margins: None</b>, and turn off{" "}
              <b>Headers and footers</b>.
            </>,
          )}
        </li>
        <li>
          {L(
            <>
              Ukuran kertas di jendela cetak dan di pengaturan printer harus sama dengan pilihan di sini. Untuk 4R pilih{" "}
              <b>4 x 6 in (10 x 15 cm)</b>. Untuk kertas foto pilih jenis Photo/Glossy dan kualitas tinggi.
            </>,
            <>
              The paper size in the print window and in the printer settings must match the one chosen here. For 4R choose{" "}
              <b>4 x 6 in (10 x 15 cm)</b>. For photo paper choose Photo/Glossy and high quality.
            </>,
          )}
        </li>
        <li>
          {L(
            <>
              <b>Margin setipis mungkin:</b> tekan &quot;Cetak tes margin printer&quot; sekali untuk tiap ukuran kertas. Angka
              terkecil yang garisnya tercetak utuh di keempat sisi adalah margin minimal printer, isi angka itu di Margin tepi.
              Pakai 0 mm hanya kalau mode tanpa tepi (borderless) di driver printer aktif.
            </>,
            <>
              <b>The thinnest possible margin:</b> press &quot;Print a printer margin test&quot; once for each paper size. The
              smallest number whose line prints fully on all four sides is the printer&apos;s minimum margin; enter it in Edge
              margin. Use 0 mm only when borderless mode is on in the printer driver.
            </>,
          )}
        </li>
        <li>
          {L(
            "Garis jalur potong dibuat sampai tepi kertas, jadi mudah diluruskan di pemotong kertas. Garis hanya terlihat di sela foto dan di margin, tidak menimpa foto.",
            "Cutting guides run to the paper edge so they are easy to line up on a paper cutter. They only show between photos and in the margin, never over a photo.",
          )}
        </li>
        <li>
          {L(
            "Sebelum memakai kertas foto, coba cetak sekali di HVS lalu ukur dengan penggaris. Foto 3×4 harus tepat 30 × 40 mm.",
            "Before using photo paper, print once on plain paper and measure with a ruler. A 3×4 photo must be exactly 30 × 40 mm.",
          )}
        </li>
        {extra}
      </ol>
    </details>
  );
}
