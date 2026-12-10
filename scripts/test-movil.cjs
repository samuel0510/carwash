// Captura la vista Estaciones en tamaño de celular y prueba los botones − / +.
// Uso: electron scripts/test-movil.cjs   (requiere `npm run build`)
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

// Sin GPU la captura de una ventana oculta refleja siempre el último render
app.disableHardwareAcceleration();

app.whenReady().then(async () => {
  const raiz = path.join(__dirname, '..');
  const win = new BrowserWindow({ show: false, width: 390, height: 844 });
  await win.loadFile(path.join(raiz, 'dist', 'index.html'));
  await new Promise((r) => setTimeout(r, 1200));

  const js = (code) => win.webContents.executeJavaScript(code);

  // Ir a Estaciones desde la barra inferior móvil
  await js(`[...document.querySelectorAll('.menu-movil button')].find(b => b.textContent.includes('Estac')).click()`);
  await new Promise((r) => setTimeout(r, 600));

  const leer = () => js(`document.querySelector('.tarifa-num').value`);
  const inicial = await leer();
  await js(`document.querySelector('.tarifa-paso[aria-label="Subir 1"]').click()`);
  await new Promise((r) => setTimeout(r, 100));
  const trasSubir = await leer();
  await js(`document.querySelector('.tarifa-paso[aria-label="Bajar 1"]').click()`);
  await js(`document.querySelector('.tarifa-paso[aria-label="Bajar 1"]').click()`);
  await new Promise((r) => setTimeout(r, 100));
  const trasBajar2 = await leer();
  const anchoBarra = await js(`Math.round(document.querySelector('.tarifa-barra').getBoundingClientRect().width)`);

  console.log(`Valor inicial=${inicial} tras +1=${trasSubir} tras -2=${trasBajar2} anchoBarra=${anchoBarra}px`);

  const vista = await js(`document.querySelector('.cabecera-vista h2').textContent`);
  console.log('Vista actual: ' + vista);

  await js(`document.querySelector('.tarifa-caja').scrollIntoView({ block: 'center' })`);
  await new Promise((r) => setTimeout(r, 400));
  // Captura vía DevTools: obliga a pintar de nuevo aunque la ventana esté oculta
  win.webContents.debugger.attach('1.3');
  const { data } = await win.webContents.debugger.sendCommand('Page.captureScreenshot', { format: 'png' });
  win.webContents.debugger.detach();
  fs.writeFileSync(path.join(raiz, 'prueba-movil.png'), Buffer.from(data, 'base64'));
  console.log('OK captura movil');
  app.quit();
}).catch((e) => { console.error('ERROR', e); app.exit(1); });
