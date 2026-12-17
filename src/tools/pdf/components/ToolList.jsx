// Daftar alat di panel kiri (Gabung, Pisah, Kompres, ...).
import { TOOL_GROUPS } from "../lib/constants.js";

// Garis-garis ikon (SVG 24×24) tiap alat
const ICONS = {
  merge: (
    <>
      <path d="M8 3v6a4 4 0 0 0 4 4 4 4 0 0 1 4 4v4" />
      <path d="M16 3v6a4 4 0 0 1-4 4" />
      <path d="M13 18l3 3 3-3" />
    </>
  ),
  split: (
    <>
      <path d="M6 3v18M18 3v18" />
      <path d="M9 12h6M11 9l-3 3 3 3M13 9l3 3-3 3" />
    </>
  ),
  organize: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="9" rx="1" />
      <rect x="3" y="15" width="7" height="6" rx="1" />
      <rect x="14" y="15" width="7" height="6" rx="1" />
    </>
  ),
  compress: <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />,
  img: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="M21 16l-5-5-9 9" />
    </>
  ),
  toimg: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <circle cx="10" cy="13" r="1.6" />
      <path d="M19 18l-4-4-6 6" />
    </>
  ),
  num: <path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18" />,
  wm: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </>
  ),
};

export default function ToolList({ tool, onSelect, label }) {
  return (
    <aside className="tools" aria-label={label}>
      {TOOL_GROUPS.map((g) => (
        <div key={g.title} className="tg">
          <div className="gh">{g.title}</div>
          {g.tools.map((t) => (
            <button key={t.id} type="button" aria-pressed={tool === t.id} onClick={() => onSelect(t.id)}>
              <span className="i">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {ICONS[t.id]}
                </svg>
              </span>
              <b>{t.title}</b>
              <small>{t.sub}</small>
            </button>
          ))}
        </div>
      ))}
    </aside>
  );
}
