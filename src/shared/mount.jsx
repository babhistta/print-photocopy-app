// Memasang komponen React utama ke <div id="root"> di halaman.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

export function mount(App, props = {}) {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <App {...props} />
    </StrictMode>,
  );
}
