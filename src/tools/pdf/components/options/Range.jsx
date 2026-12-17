// Penggeser dengan angka di sebelah kanan, misalnya "Ukuran huruf  54 pt".
export default function Range({ label, min, max, value, unit = "", onChange }) {
  return (
    <div className="sec">
      <span className="lb">{label}</span>
      <div className="rng">
        <input type="range" min={min} max={max} value={value} aria-label={label} onChange={(e) => onChange(+e.target.value)} />
        <output>
          {value}
          {unit}
        </output>
      </div>
    </div>
  );
}
