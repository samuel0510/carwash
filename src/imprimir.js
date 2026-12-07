// Impresión de tickets para impresora térmica de 80 mm.
// Se inserta el ticket en un contenedor propio y la hoja de estilos de impresión
// oculta el resto de la app, así funciona igual en PC, celular y Electron.

const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// Formato $1,050.00 (coma de miles, punto decimal)
const dinero = (n) => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const NEGOCIO_POR_DEFECTO = {
  nombre: 'CarWash',
  direccion: '',
  telefono: '',
  rnc: '',
  mensaje: '¡Gracias por su visita!'
};

export function htmlTicket(ticket, negocio = NEGOCIO_POR_DEFECTO) {
  const f = new Date(ticket.fecha);
  const servicios = (ticket.servicios && ticket.servicios.length)
    ? ticket.servicios
    : [{ nombre: ticket.servicioNombre, precio: ticket.precio }];

  const lineas = servicios.map((s) => `
    <tr><td class="t-serv">${esc(s.nombre)}</td><td class="t-precio">${dinero(s.precio)}</td></tr>`).join('');

  const opcional = (etiqueta, valor) => (valor ? `<div class="t-fila"><span>${etiqueta}</span><b>${esc(valor)}</b></div>` : '');

  return `
  <div class="t-ticket">
    <div class="t-centro">
      <div class="t-negocio">${esc(negocio.nombre || 'CarWash')}</div>
      ${negocio.direccion ? `<div>${esc(negocio.direccion)}</div>` : ''}
      ${negocio.telefono ? `<div>Tel: ${esc(negocio.telefono)}</div>` : ''}
      ${negocio.rnc ? `<div>RNC/NIT: ${esc(negocio.rnc)}</div>` : ''}
    </div>
    <div class="t-linea"></div>
    <div class="t-fila"><span>Ticket</span><b>#${esc(ticket.id)}</b></div>
    <div class="t-fila"><span>Fecha</span><b>${esc(f.toLocaleDateString('es'))} ${esc(f.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }))}</b></div>
    <div class="t-fila"><span>Estación</span><b>${esc(ticket.estacionId)}</b></div>
    ${opcional('Lavador', ticket.estacionEmpleado)}
    ${opcional('Placa', ticket.placa)}
    ${opcional('Cliente', ticket.cliente)}
    <div class="t-linea"></div>
    <table class="t-tabla">${lineas}</table>
    <div class="t-linea"></div>
    <div class="t-total"><span>TOTAL</span><span>${dinero(ticket.precio)}</span></div>
    <div class="t-linea"></div>
    ${negocio.mensaje ? `<div class="t-centro t-mensaje">${esc(negocio.mensaje)}</div>` : ''}
  </div>`;
}

// Regla @page de 80 mm de ancho y el alto justo del ticket (más un margen para el corte)
export function reglaPagina(altoPx) {
  const altoMm = Math.ceil((altoPx * 25.4) / 96) + 8;
  return `@page { size: 80mm ${altoMm}mm; margin: 0; }`;
}

// Mide el ticket fuera de pantalla para saber su alto real
function medirAlto(zona) {
  const prev = zona.getAttribute('style');
  zona.setAttribute('style', 'display:block;position:absolute;left:-10000px;top:0;');
  const alto = zona.getBoundingClientRect().height;
  if (prev === null) zona.removeAttribute('style'); else zona.setAttribute('style', prev);
  return alto;
}

// ---------- Imagen del ticket (para compartir por WhatsApp o guardar) ----------
// 576 px de ancho = 72 mm imprimibles de un rollo de 80 mm a 203 dpi.

const ANCHO_IMG = 576;
const PAD = 24;
const FUENTE = '"Courier New", Courier, monospace';

function partirTexto(ctx, texto, anchoMax) {
  const palabras = String(texto ?? '').split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = '';
  for (const p of palabras) {
    const prueba = actual ? actual + ' ' + p : p;
    if (ctx.measureText(prueba).width <= anchoMax || !actual) {
      actual = prueba;
    } else {
      lineas.push(actual);
      actual = p;
    }
  }
  if (actual) lineas.push(actual);
  return lineas.length ? lineas : [''];
}

// Arma la lista de cosas a dibujar; se usa dos veces: para medir y para pintar
function disenarTicket(ctx, ticket, negocio) {
  const ops = [];
  let y = PAD;
  const ancho = ANCHO_IMG - PAD * 2;
  const fuente = (px, peso = 700) => `${peso} ${px}px ${FUENTE}`;

  const centrado = (texto, px, peso) => {
    ctx.font = fuente(px, peso);
    for (const l of partirTexto(ctx, texto, ancho)) {
      ops.push({ t: 'texto', texto: l, x: ANCHO_IMG / 2, y, font: ctx.font, align: 'center' });
      y += Math.round(px * 1.35);
    }
  };
  const linea = () => {
    y += 8;
    ops.push({ t: 'linea', y });
    y += 14;
  };
  const fila = (izq, der, px = 22, peso = 700) => {
    ctx.font = fuente(px, peso);
    const anchoDer = Math.min(ctx.measureText(der).width, ancho * 0.6);
    const lineasIzq = partirTexto(ctx, izq, ancho - anchoDer - 16);
    const alto = Math.round(px * 1.4);
    ops.push({ t: 'texto', texto: der, x: ANCHO_IMG - PAD, y, font: ctx.font, align: 'right', max: ancho * 0.6 });
    for (const l of lineasIzq) {
      ops.push({ t: 'texto', texto: l, x: PAD, y, font: ctx.font, align: 'left' });
      y += alto;
    }
  };

  const f = new Date(ticket.fecha);
  const servicios = (ticket.servicios && ticket.servicios.length)
    ? ticket.servicios
    : [{ nombre: ticket.servicioNombre, precio: ticket.precio }];

  centrado((negocio.nombre || 'CarWash').toUpperCase(), 34, 800);
  if (negocio.direccion) centrado(negocio.direccion, 20, 600);
  if (negocio.telefono) centrado('Tel: ' + negocio.telefono, 20, 600);
  if (negocio.rnc) centrado('RNC/NIT: ' + negocio.rnc, 20, 600);
  linea();
  fila('Ticket', '#' + ticket.id);
  fila('Fecha', f.toLocaleDateString('es') + ' ' + f.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }));
  fila('Estación', String(ticket.estacionId));
  if (ticket.estacionEmpleado) fila('Lavador', ticket.estacionEmpleado);
  if (ticket.placa) fila('Placa', ticket.placa);
  if (ticket.cliente) fila('Cliente', ticket.cliente);
  linea();
  for (const s of servicios) fila(s.nombre, dinero(s.precio));
  linea();
  fila('TOTAL', dinero(ticket.precio), 32, 800);
  linea();
  if (negocio.mensaje) centrado(negocio.mensaje, 22, 700);

  return { ops, alto: y + PAD };
}

export function imagenTicket(ticket, negocio = NEGOCIO_POR_DEFECTO) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const { ops, alto } = disenarTicket(ctx, ticket, negocio);

  canvas.width = ANCHO_IMG;
  canvas.height = Math.ceil(alto);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  ctx.strokeStyle = '#000';
  ctx.textBaseline = 'top';

  for (const op of ops) {
    if (op.t === 'linea') {
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(PAD, op.y + 0.5);
      ctx.lineTo(ANCHO_IMG - PAD, op.y + 0.5);
      ctx.stroke();
    } else {
      ctx.font = op.font;
      ctx.textAlign = op.align;
      ctx.fillText(op.texto, op.x, op.y, op.max);
    }
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo crear la imagen'))), 'image/png');
  });
}

// Abre el menú de compartir del teléfono; en PC (o si no hay soporte) descarga la imagen
export async function compartirTicket(ticket, negocio) {
  const blob = await imagenTicket(ticket, negocio);
  const nombre = `ticket-${ticket.id}.png`;
  const archivo = new File([blob], nombre, { type: 'image/png' });

  if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo], title: `Ticket #${ticket.id}` });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return; // el usuario cerró el menú
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let limpiezaPendiente = null;

export function imprimirTicket(ticket, negocio) {
  if (limpiezaPendiente) limpiezaPendiente();

  const zona = document.createElement('div');
  zona.id = 'zona-impresion';
  zona.innerHTML = htmlTicket(ticket, negocio);
  document.body.appendChild(zona);

  const estiloPagina = document.createElement('style');
  estiloPagina.textContent = `@media print { ${reglaPagina(medirAlto(zona))} }`;
  document.head.appendChild(estiloPagina);
  document.body.classList.add('imprimiendo');

  const limpiar = () => {
    document.body.classList.remove('imprimiendo');
    zona.remove();
    estiloPagina.remove();
    window.removeEventListener('afterprint', limpiar);
    limpiezaPendiente = null;
  };
  limpiezaPendiente = limpiar;
  window.addEventListener('afterprint', limpiar);

  // Pequeña espera para que el navegador aplique el contenido antes de imprimir
  setTimeout(() => window.print(), 50);
}
