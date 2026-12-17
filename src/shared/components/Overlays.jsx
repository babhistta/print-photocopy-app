// Lapisan di atas halaman: "Memproses..." dan bingkai kuning saat file ditarik ke jendela.

/** Tampil selama text berisi; menutupi halaman supaya tidak ada yang diklik saat memproses. */
export function BusyOverlay({ text }) {
  if (!text) return null;
  return (
    <div className="busy" role="status">
      <div>{text}</div>
    </div>
  );
}

export function DropOverlay({ show }) {
  return show ? <div className="dropzone" /> : null;
}
