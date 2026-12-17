// Meminta kata sandi untuk PDF yang terkunci.
import { useState } from "react";
import { L } from "../../../shared/i18n.js";
import { Modal } from "./Modal.jsx";

/** onDone(kataSandi) atau onDone(null) untuk melewati file. */
export default function PasswordDialog({ name, wrong, onDone }) {
  const [pw, setPw] = useState("");
  return (
    <Modal
      title={L("PDF terkunci", "Locked PDF")}
      onEscape={() => onDone(null)}
      footer={
        <>
          <button type="button" onClick={() => onDone(null)}>
            {L("Lewati file ini", "Skip this file")}
          </button>
          <button type="button" className="pri" onClick={() => onDone(pw)}>
            {L("Buka", "Open")}
          </button>
        </>
      }
    >
      <div className="mbd" style={{ width: 400, display: "grid", gap: 10 }}>
        <div>
          {L(`${name} dilindungi kata sandi.`, `${name} is password protected.`)}
          {wrong && <b className="err"> {L("Kata sandi salah.", "Wrong password.")}</b>}
        </div>
        <input
          type="password"
          className="inp"
          autoFocus
          autoComplete="off"
          placeholder={L("Kata sandi", "Password")}
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onDone(pw)}
        />
      </div>
    </Modal>
  );
}
