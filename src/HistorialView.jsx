import React, { useState, useMemo } from 'react';
import { IconoHistorial, IconoLupa, IconoPapelera, IconoImpresora, IconoCompartir } from './Icons.jsx';
import { imprimirTicket, compartirTicket } from './imprimir.js';

export default function HistorialView({ store }) {
  const { data, eliminarTicket } = store;
  const [filtro, setFiltro] = useState('');

  const tickets = useMemo(() => {
    const f = filtro.trim().toLowerCase();
    if (!f) return data.tickets;
    return data.tickets.filter((t) =>
      [t.servicioNombre, t.placa, t.cliente, `estación ${t.estacionId}`, `estacion ${t.estacionId}`, t.estacionEmpleado]
        .join(' ').toLowerCase().includes(f)
    );
  }, [data.tickets, filtro]);

  const totalFiltrado = tickets.reduce((s, t) => s + t.precio, 0);

  return (
    <div className="tarjeta">
      <h3>
        <span className="con-icono"><IconoHistorial width={16} height={16} /></span>
        {tickets.length} tickets · ${totalFiltrado}
      </h3>

      <div className="caja-buscador">
        <IconoLupa />
        <input
          placeholder="Buscar por servicio, placa, cliente, estación…"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        />
      </div>

      <div className="tabla-envoltura">
        <table className="tabla">
          <thead>
            <tr>
              <th>#</th><th>Fecha / hora</th><th>Servicio</th><th>Estación</th><th>Empleado</th><th>Placa</th><th>Cliente</th><th>Monto</th><th />
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id}>
                <td>#{t.id}</td>
                <td style={{ whiteSpace: 'nowrap', color: 'var(--texto-suave)' }}>{new Date(t.fecha).toLocaleString('es')}</td>
                <td>{t.servicioNombre}</td>
                <td><span className="badge-est">Est. {t.estacionId}</span></td>
                <td>{t.estacionEmpleado}</td>
                <td>{t.placa || '—'}</td>
                <td>{t.cliente || '—'}</td>
                <td className="monto-celda">${t.precio}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="icono-accion" onClick={() => imprimirTicket(t, store.negocio)} title="Imprimir ticket">
                    <IconoImpresora width={15} height={15} />
                  </button>
                  <button className="icono-accion" onClick={() => compartirTicket(t, store.negocio)} title="Compartir ticket (imagen)" style={{ marginLeft: 6 }}>
                    <IconoCompartir width={15} height={15} />
                  </button>
                  <button className="peligro" onClick={() => eliminarTicket(t.id)} title="Eliminar ticket" style={{ marginLeft: 6 }}>
                    <IconoPapelera width={15} height={15} />
                  </button>
                </td>
              </tr>
            ))}
            {tickets.length === 0 && (
              <tr><td colSpan="9" className="vacio">Sin tickets registrados</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
