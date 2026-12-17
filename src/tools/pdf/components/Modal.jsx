// Jendela kecil di atas halaman (kata sandi, peringatan, edit halaman, tanda tangan).
import { useEffect } from "react";
import { L } from "../../../shared/i18n.js";

/** Jendela umum. onEscape dipanggil saat tombol Esc ditekan. */
export function Modal({ title, tools, children, footer, onEscape, className = "", boxStyle, z }) {
  useEffect(() => {
    if (!onEscape) return;
    const key = (e) => e.key === "Escape" && onEscape();
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [onEscape]);
  return (
    <div className={"mdl " + className} style={z ? { zIndex: z } : undefined}>
      <div className="mbox" role="dialog" aria-modal="true" style={boxStyle}>
        <div className="mhd">
          <h3>{title}</h3>
          {tools}
        </div>
        {children}
        {footer && <div className="mft">{footer}</div>}
      </div>
    </div>
  );
}

/** Peringatan dengan satu tombol "Oke". */
export function AlertDialog({ message, onClose }) {
  return (
    <Modal
      title={L("Perhatian", "Notice")}
      onEscape={onClose}
      footer={
        <button type="button" className="pri" autoFocus onClick={onClose}>
          {L("Oke", "OK")}
        </button>
      }
    >
      <div className="mbd" style={{ width: 420 }}>
        {message}
      </div>
    </Modal>
  );
}
