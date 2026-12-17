// Deretan tombol pilihan, satu yang aktif (misalnya A4 / F4 / Letter).
// options: [[nilai, label], ...]
export default function Segmented({ options, value, onChange, className = "seg", disabled }) {
  return (
    <div className={className}>
      {options.map(([v, label]) => (
        <button
          key={String(v)}
          type="button"
          aria-pressed={String(value) === String(v)}
          disabled={disabled}
          onClick={() => onChange(v)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
