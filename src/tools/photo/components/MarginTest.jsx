// Lembar tes margin printer: garis-garis di 0 sampai 5 mm dari tiap tepi kertas.
// Angka terkecil yang garisnya tercetak utuh di keempat sisi = margin minimal printer.
import { L, num } from "../../../shared/i18n.js";

const DISTANCES = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5];

export default function MarginTest({ W, H }) {
  const sp = Math.min(8, (Math.min(W, H) - 20) / DISTANCES.length);
  const x0 = (W - DISTANCES.length * sp) / 2;
  const y0 = (H - DISTANCES.length * sp) / 2;
  const fz = Math.min(3.2, W / 42);
  const line = { stroke: "#000", strokeWidth: 0.2 };
  const lines = [
    L("Tes margin printer", "Printer margin test"),
    L("Angka terkecil yang garisnya tercetak utuh", "The smallest number whose line prints fully"),
    L("di keempat sisi = margin minimal printer.", "on all four sides = the printer's minimum margin."),
    L("Isi angka itu di kolom Margin tepi.", "Enter that number in Edge margin."),
  ];
  return (
    <svg
      width={W + "mm"}
      height={H + "mm"}
      viewBox={`0 0 ${W} ${H}`}
      style={{ position: "absolute", inset: 0 }}
      fontFamily="Arial,sans-serif"
      fontSize="2.2"
      textAnchor="middle"
      fill="#222"
      strokeLinecap="butt"
    >
      {DISTANCES.map((d, i) => {
        const x = x0 + i * sp + 0.6;
        const y = y0 + i * sp + 0.6;
        const len = sp - 1.2;
        const t = num(d);
        return (
          <g key={d}>
            {/* atas, bawah, kiri, kanan */}
            <line {...line} x1={x} x2={x + len} y1={d} y2={d} />
            <text x={x + len / 2} y={d + 4.2}>
              {t}
            </text>
            <line {...line} x1={x} x2={x + len} y1={H - d} y2={H - d} />
            <text x={x + len / 2} y={H - d - 2.2}>
              {t}
            </text>
            <line {...line} y1={y} y2={y + len} x1={d} x2={d} />
            <text x={d + 4.2} y={y + len / 2 + 0.7}>
              {t}
            </text>
            <line {...line} y1={y} y2={y + len} x1={W - d} x2={W - d} />
            <text x={W - d - 4.2} y={y + len / 2 + 0.7}>
              {t}
            </text>
          </g>
        );
      })}
      {lines.map((t, i) => (
        <text key={i} x={W / 2} y={H / 2 - fz * 2 + i * fz * 1.5} fontSize={i ? fz : fz * 1.2} fontWeight={i ? 400 : 700}>
          {t}
        </text>
      ))}
    </svg>
  );
}
