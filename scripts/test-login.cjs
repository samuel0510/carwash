// Prueba el login en modo local: crear acceso, contraseña incorrecta, entrar, salir.
// Toma capturas en escritorio y en celular.
// Uso: electron scripts/test-login.cjs   (requiere `npm run build`)
const { app, BrowserWindow, session } = require('electron');
const fs = require('fs');
const path = require('path');

app.disableHardwareAcceleration();

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

app.whenReady().then(async () => {
  const raiz = path.join(__dirname, '..');
  // Sesión en memoria: no toca los datos reales del usuario
  const ses = session.fromPartition('prueba-login-' + Date.now());
  const win = new BrowserWindow({ show: false, width: 1280, height: 800, webPreferences: { session: ses } });
  await win.loadFile(path.join(raiz, 'dist', 'index.html'));
  await esperar(1200);

  const js = (code) => win.webContents.executeJavaScript(code);
  win.webContents.debugger.attach('1.3');
  const captura = async (nombre) => {
    // Congela las animaciones en el momento de la espuma para que la captura sea estable
    const { data } = await win.webContents.debugger.sendCommand('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(raiz, nombre), Buffer.from(data, 'base64'));
  };

  // Escribe en un input controlado por React
  const escribir = (selector, valor) => js(`(() => {
    const el = document.querySelectorAll('.lv-campo input')[${selector}];
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(el, ${JSON.stringify(valor)});
    el.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  const texto = (sel) => js(`(document.querySelector(${JSON.stringify(sel)}) || {}).textContent || ''`);
  const enviar = () => js(`document.querySelector('.lv-boton').click()`);

  const r = [];
  r.push('Titulo inicial: ' + await texto('.lv-tarjeta h2'));
  r.push('Campos: ' + await js(`document.querySelectorAll('.lv-campo input').length`));
  await esperar(3400); // momento del lavado con espuma
  await captura('prueba-login-escritorio.png');

  // Contraseñas distintas
  await escribir(0, 'admin'); await escribir(1, 'secreta1'); await escribir(2, 'otra-cosa');
  await enviar(); await esperar(300);
  r.push('Error no coinciden: ' + await texto('.lv-error'));

  // Crear acceso
  await escribir(2, 'secreta1');
  await enviar(); await esperar(2500);
  r.push('Tras crear, panel visible: ' + await js(`!!document.querySelector('.sidebar')`));
  r.push('Usuario mostrado: ' + await texto('.usuario-nombre'));
  r.push('Hash guardado (no texto plano): ' + await js(`(() => { const u = JSON.parse(localStorage.getItem('carwash-usuario-local')); return u.hash.length === 64 && !JSON.stringify(u).includes('secreta1'); })()`));

  // Salir
  await js(`document.querySelector('.usuario-chip button').click()`); await esperar(800);
  r.push('Tras salir, titulo: ' + await texto('.lv-tarjeta h2'));

  // Contraseña incorrecta
  await escribir(0, 'admin'); await escribir(1, 'mal-clave');
  await enviar(); await esperar(1500);
  r.push('Error clave mala: ' + await texto('.lv-error'));
  r.push('Panel visible con clave mala: ' + await js(`!!document.querySelector('.sidebar')`));

  // Correcta (usuario sin distinguir mayúsculas)
  await escribir(0, 'ADMIN'); await escribir(1, 'secreta1');
  await enviar(); await esperar(2500);
  r.push('Entra con clave correcta: ' + await js(`!!document.querySelector('.sidebar')`));

  // Recargar: la sesión recordada se mantiene
  await win.webContents.reload(); await esperar(1800);
  r.push('Sesion tras recargar: ' + await js(`!!document.querySelector('.sidebar')`));

  // Vista móvil del login en celulares angostos (360 px es lo común en Android)
  await js(`document.querySelector('.usuario-chip button').click()`); await esperar(800);
  const desbordes = [];
  for (const ancho of [320, 360, 390]) {
    win.setContentSize(ancho, 800); await esperar(700);
    // Enfoca el campo como hace el celular y mide si algo se sale o se desplaza
    const m = await js(`(() => {
      document.querySelector('.lv-campo input').focus();
      const lv = document.querySelector('.lv');
      const t = document.querySelector('.lv-tarjeta').getBoundingClientRect();
      const e = document.querySelector('.lv-escena').getBoundingClientRect();
      return {
        desborde: lv.scrollWidth - lv.clientWidth,
        desplazado: lv.scrollLeft,
        tarjetaIzq: Math.round(t.left), tarjetaDer: Math.round(window.innerWidth - t.right),
        escenaIzq: Math.round(e.left), escenaDer: Math.round(window.innerWidth - e.right)
      };
    })()`);
    desbordes.push(`${ancho}px -> ${JSON.stringify(m)}`);
    if (ancho === 360) { await esperar(2600); await captura('prueba-login-movil.png'); }
  }
  r.push('Medidas movil:\n  ' + desbordes.join('\n  '));
  const movilOk = desbordes.every((d) => /"desborde":0,"desplazado":0/.test(d));
  r.push('Movil sin desborde horizontal: ' + movilOk);
  if (!movilOk) {
    console.log(r.join('\n'));
    throw new Error('Hay desborde horizontal en movil');
  }

  console.log(r.join('\n'));
  console.log('OK prueba login');
  win.webContents.debugger.detach();
  app.quit();
}).catch((e) => { console.error('ERROR', e); app.exit(1); });
