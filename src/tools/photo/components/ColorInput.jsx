// Kotak pilih warna yang baru melapor setelah jendela warna ditutup
// (bukan setiap kali warna digeser), karena mengganti latar foto butuh waktu.
import { useEffect, useRef } from "react";

export default function ColorInput({ value, onPick, label, ...rest }) {
  const ref = useRef(null);
  const cb = useRef(onPick);
  cb.current = onPick;
  useEffect(() => {
    ref.current.value = value;
  }, [value]);
  useEffect(() => {
    const el = ref.current;
    const change = () => cb.current(el.value);
    el.addEventListener("change", change); // "change" asli peramban, bukan onChange React
    return () => el.removeEventListener("change", change);
  }, []);
  return <input ref={ref} type="color" defaultValue={value} aria-label={label} {...rest} />;
}
