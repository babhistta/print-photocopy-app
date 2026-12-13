// Membuat ikon aplikasi (PNG 512px) dari logo Bernice. Jalankan: npm run icon
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'app', 'tools', 'scan-dokumen.html'), 'utf8');
const fav = decodeURIComponent(html.match(/<link rel="icon"[^>]*href="data:image\/svg\+xml,([^"]+)"/)[1]);
app.disableHardwareAcceleration();
app.whenReady().then(async () => {
  const w = new BrowserWindow({ width: 512, height: 512, show: false, frame: false, transparent: true, useContentSize: true, webPreferences: { offscreen: true } });
  const svg = fav.replace('<svg ', '<svg width="512" height="512" ');
  await w.loadURL('data:text/html,' + encodeURIComponent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`));
  await new Promise(r => setTimeout(r, 400));
  const img = await w.webContents.capturePage({ x: 0, y: 0, width: 512, height: 512 });
  const png = img.resize({ width: 512, height: 512 }).toPNG();
  fs.writeFileSync(path.join(__dirname, 'icon.png'), png);
  fs.writeFileSync(path.join(__dirname, '..', 'app', 'icon.png'), png);
  console.log('icon ok', png.length);
  app.quit();
});
