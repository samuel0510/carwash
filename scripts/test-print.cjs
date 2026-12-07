// Prueba visual del ticket impreso.
// Uso: npx electron scripts/test-print.cjs   (requiere haber corrido `npm run build`)
// Genera prueba-ticket.png (vista en modo impresión) y prueba-ticket.pdf (80 mm).
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

app.whenReady().then(async () => {
  const raiz = path.join(__dirname, '..');
  const assets = path.join(raiz, 'dist', 'assets');
  const cssFile = fs.readdirSync(assets).find((f) => f.endsWith('.css'));
  const css = fs.readFileSync(path.join(assets, cssFile), 'utf-8');
  // El Node de Electron no detecta ESM en .js; se usa una copia temporal .mjs
  const modTmp = path.join(raiz, 'scripts', '_imprimir-tmp.mjs');
  fs.copyFileSync(path.join(raiz, 'src', 'imprimir.js'), modTmp);
  const { htmlTicket } = await import('file:///' + modTmp.replace(/\\/g, '/'));
  fs.unlinkSync(modTmp);

  const ticket = {
    id: 42,
    fecha: new Date('2026-12-07T15:30:00').toISOString(),
    estacionId: 3,
    estacionEmpleado: 'José <Pérez>',
    placa: 'A123456',
    cliente: 'María & Co.',
    servicios: [
      { nombre: 'Lavado Básico', precio: 150 },
      { nombre: 'Lavado Premium (motor + tapicería)', precio: 500 },
      { nombre: 'Encerado', precio: 400 }
    ],
    precio: 1050
  };
  const negocio = {
    nombre: 'Lavado El Brillo',
    direccion: 'Av. Principal #25, Santo Domingo',
    telefono: '809-555-1234',
    rnc: '1-23-45678-9',
    mensaje: '¡Gracias por su visita!'
  };

  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head>
  <body class="imprimiendo">
    <div id="root"><h1 style="font-size:40px">ESTO NO DEBE IMPRIMIRSE</h1></div>
    <div id="zona-impresion">${htmlTicket(ticket, negocio)}</div>
  </body></html>`;

  const tmp = path.join(raiz, 'prueba-ticket.html');
  fs.writeFileSync(tmp, html);

  const win = new BrowserWindow({ show: false, width: 420, height: 900 });
  await win.loadFile(tmp);

  win.webContents.debugger.attach('1.3');
  await win.webContents.debugger.sendCommand('Emulation.setEmulatedMedia', { media: 'print' });
  await new Promise((r) => setTimeout(r, 300));
  const img = await win.webContents.capturePage();
  fs.writeFileSync(path.join(raiz, 'prueba-ticket.png'), img.toPNG());
  win.webContents.debugger.detach();

  const pdf = await win.webContents.printToPDF({
    pageSize: { width: 80 / 25.4, height: 200 / 25.4 },
    margins: { marginType: 'none' },
    printBackground: true
  });
  fs.writeFileSync(path.join(raiz, 'prueba-ticket.pdf'), pdf);

  fs.unlinkSync(tmp);
  console.log('OK png y pdf generados');
  app.quit();
}).catch((e) => { console.error('ERROR', e); app.exit(1); });
