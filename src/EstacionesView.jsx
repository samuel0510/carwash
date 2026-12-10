import React, { useState, useMemo } from 'react';
import { resumenPorEstacion } from './store.js';
import { IconoGrafica, IconoExcel, IconoDinero, IconoEstacion, IconoTicket, IconoHistorial, IconoCalendario } from './Icons.jsx';
import { crearXlsx, descargarBlob } from './excel.js';

function abrir(input) {
  if (!input) return;
  try { input.showPicker(); } catch { input.focus(); }
}

// El calendario se abre con un clic en cualquier parte de la caja
function CampoFecha({ etiqueta, valor, cambiar }) {
  return (
    <span
      className="fecha-caja"
      onMouseDown={(e) => {
        // Evita que el clic seleccione día/mes/año en vez de abrir el calendario
        e.preventDefault();
        abrir(e.currentTarget.querySelector('input'));
      }}
    >
      <IconoCalendario width={16} height={16} />
      <label>{etiqueta}</label>
      <input type="date" value={valor} onChange={(e) => cambiar(e.target.value)} />
      {valor && (
        <button
          type="button"
          className="fecha-limpiar"
          title="Quitar fecha"
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); cambiar(''); }}
        >×</button>
      )}
    </span>
  );
}

const fmtFecha = (iso) => new Date(iso).toLocaleDateString('es');
const fmtHora = (iso) => new Date(iso).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
const redondear = (n) => Math.round(n * 100) / 100;

export default function EstacionesView({ store, resumenHoy }) {
  const { data } = store;
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [modoComision, setModoComision] = useState('porcentaje'); // 'porcentaje' | 'fijo'
  const [tarifa, setTarifa] = useState(10);

  const resumen = useMemo(
    () => resumenPorEstacion(data.estaciones, data.tickets, desde, hasta),
    [data.estaciones, data.tickets, desde, hasta]
  );

  const totalGeneral = resumen.reduce((s, r) => s + r.monto, 0);
  const totalTickets = resumen.reduce((s, r) => s + r.cantidad, 0);

  const comisionDe = (r) => (modoComision === 'porcentaje'
    ? (r.monto * tarifa) / 100
    : r.cantidad * tarifa);
  const comisionTotal = (modoComision === 'porcentaje'
    ? (totalGeneral * tarifa) / 100
    : totalTickets * tarifa);
  const etiquetaComision = modoComision === 'porcentaje' ? `${tarifa}% del monto` : `$${tarifa}/ticket`;
  const maxTarifa = modoComision === 'porcentaje' ? 100 : 500;

  const exportarExcel = () => {
    const d0 = desde ? new Date(desde + 'T00:00:00') : null;
    const d1 = hasta ? new Date(hasta + 'T23:59:59') : null;
    const ticketsRango = data.tickets
      .filter((t) => {
        const f = new Date(t.fecha);
        return (!d0 || f >= d0) && (!d1 || f <= d1);
      })
      .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

    const comisionTicket = (t) => (modoComision === 'porcentaje' ? (t.precio * tarifa) / 100 : tarifa);
    const tituloComision = `Comisión (${etiquetaComision})`;

    const hojaResumen = {
      nombre: 'Pagos por estación',
      columnas: [
        { titulo: 'Estación', ancho: 11 },
        { titulo: 'Empleado', ancho: 22 },
        { titulo: 'Tickets', ancho: 10 },
        { titulo: 'Monto', ancho: 14, moneda: true },
        { titulo: tituloComision, ancho: 24, moneda: true },
        { titulo: 'Servicios realizados', ancho: 50 }
      ],
      filas: resumen.map((r) => [
        r.id,
        r.empleado,
        r.cantidad,
        r.monto,
        redondear(comisionDe(r)),
        Object.entries(r.porServicio).map(([n, c]) => `${n} x${c}`).join(', ')
      ]),
      total: ['TOTAL', '', totalTickets, totalGeneral, redondear(comisionTotal), '']
    };

    const hojaDetalle = {
      nombre: 'Detalle de tickets',
      columnas: [
        { titulo: 'Ticket', ancho: 9 },
        { titulo: 'Fecha', ancho: 12 },
        { titulo: 'Hora', ancho: 9 },
        { titulo: 'Estación', ancho: 10 },
        { titulo: 'Empleado', ancho: 20 },
        { titulo: 'Servicios', ancho: 40 },
        { titulo: 'Placa', ancho: 12 },
        { titulo: 'Cliente', ancho: 20 },
        { titulo: 'Monto', ancho: 13, moneda: true },
        { titulo: tituloComision, ancho: 24, moneda: true }
      ],
      filas: ticketsRango.map((t) => [
        t.id,
        fmtFecha(t.fecha),
        fmtHora(t.fecha),
        t.estacionId,
        t.estacionEmpleado || '',
        (t.servicios && t.servicios.length ? t.servicios.map((s) => s.nombre).join(' + ') : t.servicioNombre),
        t.placa || '',
        t.cliente || '',
        t.precio,
        redondear(comisionTicket(t))
      ]),
      total: [
        'TOTAL', '', '', '', '', `${ticketsRango.length} tickets`, '', '',
        ticketsRango.reduce((s, t) => s + t.precio, 0),
        redondear(ticketsRango.reduce((s, t) => s + comisionTicket(t), 0))
      ]
    };

    const rango = desde || hasta ? `_${desde || 'inicio'}_a_${hasta || 'hoy'}` : '_completo';
    descargarBlob(crearXlsx([hojaResumen, hojaDetalle]), `reporte-carwash${rango}.xlsx`);
  };

  return (
    <div>
      <div className="tarjeta">
        <h3>
          <span className="con-icono"><IconoGrafica width={16} height={16} /></span>
          Pagos por estación
        </h3>

        <div className="filtros">
          <CampoFecha etiqueta="Desde" valor={desde} cambiar={setDesde} />
          <CampoFecha etiqueta="Hasta" valor={hasta} cambiar={setHasta} />
          <button className="secundario" onClick={() => { setDesde(''); setHasta(''); }}>
            <IconoHistorial width={15} height={15} />
            Todo el historial
          </button>
          <label>
            Comisión:
            <select
              value={modoComision}
              onChange={(e) => {
                const modo = e.target.value;
                setModoComision(modo);
                setTarifa((t) => Math.min(t, modo === 'porcentaje' ? 100 : 500));
              }}
            >
              <option value="porcentaje">Porcentaje del monto</option>
              <option value="fijo">Monto fijo por ticket</option>
            </select>
          </label>
          <span className="tarifa-caja">
            <span className="tarifa-control">
              <button
                type="button"
                className="tarifa-paso"
                aria-label="Bajar 1"
                onClick={() => setTarifa((t) => Math.max(0, t - 1))}
              >−</button>
              <input
                className="tarifa-num"
                type="number"
                inputMode="numeric"
                min="0"
                max={maxTarifa}
                value={tarifa}
                onChange={(e) => setTarifa(Math.min(maxTarifa, Math.max(0, Number(e.target.value) || 0)))}
              />
              <b style={{ color: 'var(--ambar)' }}>
                {modoComision === 'porcentaje' ? '%' : '$'}
              </b>
              <button
                type="button"
                className="tarifa-paso"
                aria-label="Subir 1"
                onClick={() => setTarifa((t) => Math.min(maxTarifa, t + 1))}
              >+</button>
            </span>
            <input
              className="tarifa-barra"
              type="range"
              min="0"
              max={maxTarifa}
              step="1"
              value={tarifa}
              onChange={(e) => setTarifa(Number(e.target.value))}
            />
          </span>
          <button className="secundario boton-excel" onClick={exportarExcel}>
            <IconoExcel width={15} height={15} />
            Exportar Excel
          </button>
        </div>

        <div className="tabla-envoltura">
          <table className="tabla">
            <thead>
              <tr>
                <th>Estación</th>
                <th>Empleado</th>
                <th>Tickets</th>
                <th>Monto</th>
                <th>Comisión</th>
                <th>Servicios realizados</th>
              </tr>
            </thead>
            <tbody>
              {resumen.map((r) => (
                <tr key={r.id}>
                  <td><span className="badge-est"><IconoEstacion width={13} height={13} /> {r.id}</span></td>
                  <td>{r.empleado}</td>
                  <td><b>{r.cantidad}</b></td>
                  <td className="monto-celda">${r.monto}</td>
                  <td className="comision-celda">${comisionDe(r).toFixed(2)}</td>
                  <td className="detalle">
                    {Object.entries(r.porServicio).length === 0
                      ? '—'
                      : Object.entries(r.porServicio).map(([n, c]) => `${n} x${c}`).join(', ')}
                  </td>
                </tr>
              ))}
              <tr className="totales">
                <td colSpan="2">TOTAL</td>
                <td>{totalTickets}</td>
                <td>${totalGeneral}</td>
                <td>${comisionTotal.toFixed(2)}</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
        <small className="ayuda">
          Comisión actual: <b>{etiquetaComision}</b>. Sin filtro de fechas se muestra todo el historial.
        </small>
      </div>

      <div className="tarjeta">
        <h3>
          <span className="con-icono"><IconoEstacion width={16} height={16} /></span>
          Carga de hoy — reparto equitativo
        </h3>
        <div className="estaciones-grid">
          {resumenHoy.map((r) => (
            <div className="estacion-box" key={r.id}>
              <div className="est-num">{r.id}</div>
              <div className="est-nombre">{r.empleado}</div>
              <div className="est-dato"><IconoTicket width={13} height={13} style={{ verticalAlign: '-2px' }} /> {r.cantidad} tickets</div>
              <div className="est-dato destacado"><IconoDinero width={13} height={13} style={{ verticalAlign: '-2px' }} /> ${r.monto}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
