// Beranda: memilih layanan.
import { useEffect, useState } from "react";
import ServiceIcon from "../shared/components/ServiceIcon.jsx";
import { L, keyLabel } from "../shared/i18n.js";
import { SERVICES } from "./services.js";

export default function Home() {
  // Tombol pintas tiap layanan (misalnya Ctrl+1), dari main.js.
  const [keys, setKeys] = useState({});
  useEffect(() => {
    window.bn.info().then((info) => setKeys(Object.fromEntries(info.tabs.map((t) => [t.id, t.key]))));
  }, []);

  return (
    <main>
      <h1>{L("Mau mengerjakan apa?", "What would you like to do?")}</h1>
      <p className="lead">
        {L(
          "Pilih layanan. Semua bisa dipakai tanpa internet, dan hasil PDF/JPG langsung tersimpan di folder hasil.",
          "Choose a service. Everything works offline, and PDF/JPG results are saved straight to the output folder.",
        )}
      </p>

      <div className="grid">
        {SERVICES.map((s) => (
          <button key={s.id} type="button" className={s.main ? "card main" : "card"} onClick={() => window.bn.go(s.id)}>
            <span className="ic">
              <ServiceIcon name={s.id} />
            </span>
            <h2>
              {s.title}
              {keys[s.id] && <kbd>{keys[s.id]}</kbd>}
            </h2>
            <p>{s.text}</p>
            <ul>
              {s.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </button>
        ))}
      </div>

      <div className="foot">
        <span>
          <b>Ctrl+Tab</b> {L("pindah layanan", "switch service")}
        </span>
        <span>
          <b>{keyLabel("Ctrl+Shift+O")}</b> {L("buka folder hasil", "open output folder")}
        </span>
        <span>
          {L(
            "Pekerjaan di tiap layanan tetap tersimpan saat Anda pindah tab.",
            "Work in each service is kept when you switch tabs.",
          )}
        </span>
      </div>
    </main>
  );
}
