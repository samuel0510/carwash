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
