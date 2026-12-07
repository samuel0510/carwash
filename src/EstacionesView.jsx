import React, { useState, useMemo } from 'react';
import { resumenPorEstacion } from './store.js';
import { IconoGrafica, IconoDescargar, IconoDinero, IconoEstacion, IconoTicket, IconoHistorial } from './Icons.jsx';

// Hace que el calendario se abra al hacer clic en cualquier parte del campo
function CampoFecha({ etiqueta, valor, cambiar }) {
  return (
    <span className="fecha-caja" onClick={(e) => {
      const inp = e.currentTarget.querySelector('input');
      if (inp) try { inp.showPicker(); } catch { /* ignorar */ }
    }}>
      <label>{etiqueta}</label>
      <input type="date" value={valor} onChange={(e) => cambiar(e.target.value)} onClick={(e) => e.stopPropagation()} />
    </span>
  );
}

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

  const exportarCSV = async () => {
    const cab = ['Estación', 'Empleado', 'Tickets', 'Monto ($)', `Comisión (${etiquetaComision})`, 'Detalle de servicios'];
    const filas = resumen.map((r) => [
      `Estación ${r.id}`,
      r.empleado,
      r.cantidad,
      r.monto,
      comisionDe(r).toFixed(2),
      Object.entries(r.porServicio).map(([n, c]) => `${n} x${c}`).join('; ')
    ]);
    filas.push(['TOTAL', '', totalTickets, totalGeneral, comisionTotal.toFixed(2), '']);
    const csv = [cab, ...filas].map((f) => f.join(',')).join('\n');
    if (window.carwashAPI) {
      const r = await window.carwashAPI.exportCSV(csv, 'reporte-estaciones.csv');
      if (r.ok) alert('Exportado a: ' + r.path);
    } else {
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'reporte-estaciones.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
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
            <select value={modoComision} onChange={(e) => setModoComision(e.target.value)}>
              <option value="porcentaje">Porcentaje del monto</option>
              <option value="fijo">Monto fijo por ticket</option>
            </select>
          </label>
          <span className="tarifa-caja">
            <input
              className="tarifa-num"
              type="number"
              min="0"
              max={modoComision === 'porcentaje' ? 100 : 500}
              value={tarifa}
              onChange={(e) => setTarifa(Math.max(0, Number(e.target.value) || 0))}
            />
            <b style={{ color: 'var(--ambar)' }}>
              {modoComision === 'porcentaje' ? '%' : '$'}
            </b>
            <input
              type="range"
              min="0"
              max={modoComision === 'porcentaje' ? 100 : 500}
              value={tarifa}
              onChange={(e) => setTarifa(Number(e.target.value))}
            />
          </span>
          <button className="secundario" onClick={exportarCSV}>
            <IconoDescargar width={15} height={15} />
            Exportar CSV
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
