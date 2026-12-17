// Bilah tab: logo (ke Beranda), satu tombol per layanan, dan tombol "Folder hasil".
// Daftar tab dan tab yang aktif datang dari main.js lewat window.bn (preload.js).
import { useEffect, useState } from "react";
import Logo from "../shared/components/Logo.jsx";
import ServiceIcon from "../shared/components/ServiceIcon.jsx";
import { L, keyLabel } from "../shared/i18n.js";

export default function Shell() {
  const [tabs, setTabs] = useState([]);
  // active: tab yang sedang tampil. opened: tab yang sudah pernah dibuka (pekerjaannya tersimpan).
  const [state, setState] = useState({ active: null, opened: [] });

  useEffect(() => {
    window.bn.info().then((info) => {
      setTabs(info.tabs);
      setState((s) => ({ ...s, active: info.active }));
    });
    window.bn.onTabs(setState);
  }, []);

  return (
    <>
      <button className="brand" type="button" title={L("Beranda", "Home")} onClick={() => window.bn.go("home")}>
        <Logo className="logo" />
      </button>
      <nav aria-label={L("Layanan", "Services")}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            title={t.id === "home" ? t.title : `${t.title} (${t.key})`}
            aria-current={state.active === t.id ? "page" : undefined}
            className={t.id !== "home" && state.opened.includes(t.id) ? "open" : ""}
            onClick={() => window.bn.go(t.id)}
          >
            <ServiceIcon name={t.id} />
            {t.title}
            <span className="dot" title={L("Sedang dibuka", "Open")} />
          </button>
        ))}
      </nav>
      <div className="r">
        <button
          type="button"
          title={keyLabel(L("Buka folder hasil (Ctrl+Shift+O)", "Open output folder (Ctrl+Shift+O)"))}
          onClick={() => window.bn.folder()}
        >
          <ServiceIcon name="folder" />
          {L("Folder hasil", "Output folder")}
        </button>
      </div>
    </>
  );
}
