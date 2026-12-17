// Penggeser dengan label di kiri dan angka di kanan (Zoom, Kecerahan, ...).
import { useId } from "react";

export default function Slider({ label, min, max, step, value, shown, disabled, onChange }) {
  const id = useId();
  return (
    <div className="sl">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(+e.target.value)}
      />
      <output>{shown ?? value}</output>
    </div>
  );
}
