// Membuat ikon aplikasi (PNG 512px) dari build/icon.svg. Jalankan: npm run icon
// Hasilnya dipakai installer (build/icon.png) dan jendela aplikasi (src/public/icon.png).
const { app, BrowserWindow } = require("electron");
const fs = require("fs");
const path = require("path");

const svg = fs.readFileSync(path.join(__dirname, "icon.svg"), "utf8").replace("<svg ", '<svg width="512" height="512" ');
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const w = new BrowserWindow({ width: 512, height: 512, show: false, frame: false, transparent: true, useContentSize: true, webPreferences: { offscreen: true } });
  await w.loadURL("data:text/html," + encodeURIComponent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`));
  await new Promise((r) => setTimeout(r, 400));
  const img = await w.webContents.capturePage({ x: 0, y: 0, width: 512, height: 512 });
  const png = img.resize({ width: 512, height: 512 }).toPNG();
  fs.writeFileSync(path.join(__dirname, "icon.png"), png);
  fs.writeFileSync(path.join(__dirname, "..", "src", "public", "icon.png"), png);
  console.log("icon ok", png.length);
  app.quit();
});
