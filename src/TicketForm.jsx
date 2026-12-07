import React, { useState, useMemo } from 'react';
import { estacionSugerida } from './store.js';
import { IconoSpray, IconoEstacion, IconoDinero, IconoCheck, IconoMas, IconoSparkle, IconoX, IconoImpresora, IconoCompartir } from './Icons.jsx';
import { imprimirTicket, compartirTicket } from './imprimir.js';

export default function TicketForm({ store }) {
  const { data, agregarTicket } = store;
  const [elegidos, setElegidos] = useState([]);
  const [estacionId, setEstacionId] = useState('');
  const [placa, setPlaca] = useState('');
  const [cliente, setCliente] = useState('');
  const [autoSugerir, setAutoSugerir] = useState(true);
  const [mensaje, setMensaje] = useState(null);

  const sugerida = useMemo(
    () => estacionSugerida(data.estaciones, data.tickets),
    [data.estaciones, data.tickets]
  );

  const total = elegidos.reduce((s, x) => s + x.precio, 0);

  const alternarServicio = (s) => {
    setElegidos((prev) => {
      const ya = prev.find((x) => x.id === s.id);
      if (ya) return prev.filter((x) => x.id !== s.id);
      if (prev.length === 0 && autoSugerir && sugerida) setEstacionId(String(sugerida.id));
      return [...prev, s];
    });
  };

  const registrar = (e) => {
    e.preventDefault();
    const estacion = data.estaciones.find((x) => x.id === Number(estacionId));
    if (elegidos.length === 0 || !estacion) {
      setMensaje({ tipo: 'error', texto: 'Elige al menos un servicio y una estación.' });
      return;
    }
    const detalles = elegidos.map((s) => ({ id: s.id, nombre: s.nombre, precio: s.precio, duracion: s.duracion ?? null }));
    const nuevo = {
      fecha: new Date().toISOString(),
      servicios: detalles,
      servicioId: detalles[0].id,
      servicioNombre: detalles.map((d) => d.nombre).join(' + '),
      precio: total,
      estacionId: estacion.id,
      estacionEmpleado: estacion.empleado,
      placa: placa.trim(),
      cliente: cliente.trim()
    };
    agregarTicket(nuevo);
    setMensaje({
      tipo: 'ok',
      texto: `Ticket #${data.contadorTickets + 1} — ${detalles.map((d) => d.nombre).join(' + ')} — $${total} — Estación ${estacion.id} (${estacion.empleado})`,
      ticket: { id: data.contadorTickets + 1, ...nuevo }
    });
    setElegidos([]);
    setEstacionId('');
    setPlaca('');
    setCliente('');
  };

  return (
    <form onSubmit={registrar}>
      <div className="tarjeta">
        <h3>
          <span className="con-icono"><IconoSpray width={16} height={16} /></span>
          Servicios — puedes combinar varios en un mismo ticket
        </h3>
        <div className="servicios-grid">
          {data.servicios.map((s) => {
            const activo = elegidos.some((x) => x.id === s.id);
            return (
              <button
                type="button"
                key={s.id}
                className={activo ? 'servicio elegido' : 'servicio'}
                onClick={() => alternarServicio(s)}
              >
                <span className="nombre">{s.nombre}</span>
                <span className="precio">${s.precio}</span>
                {s.duracion ? <span className="duracion">~{s.duracion} min</span> : null}
                <span className="check"><IconoCheck width={14} height={14} strokeWidth={2.5} /></span>
              </button>
            );
          })}
        </div>

        {elegidos.length > 0 && (
          <div className="lista-elegidos">
            {elegidos.map((s) => (
              <span className="elegido-chip" key={s.id}>
                {s.nombre} · ${s.precio}
                <button type="button" onClick={() => alternarServicio(s)} title="Quitar">
                  <IconoX width={13} height={13} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="tarjeta">
        <h3>
          <span className="con-icono"><IconoEstacion width={16} height={16} /></span>
          Asignación de estación
        </h3>

        <label className="fila-check" style={{ marginBottom: 14 }}>
          <input
            type="checkbox"
            checked={autoSugerir}
            onChange={(e) => {
              setAutoSugerir(e.target.checked);
              if (e.target.checked && sugerida) setEstacionId(String(sugerida.id));
            }}
          />
          <span style={{ textTransform: 'none', letterSpacing: 0, fontSize: 14, color: 'var(--texto)' }}>
            Asignar automáticamente la estación con menos carga <IconoSparkle width={15} height={15} style={{ color: 'var(--ambar)' }} />
          </span>
        </label>

        <div className="selects">
          <select value={estacionId} onChange={(e) => setEstacionId(e.target.value)}>
            <option value="">— Selecciona estación —</option>
            {data.estaciones.map((e) => (
              <option key={e.id} value={e.id}>
                Estación {e.id} — {e.empleado}
              </option>
            ))}
          </select>
          {autoSugerir && sugerida && (
            <button type="button" className="secundario" onClick={() => setEstacionId(String(sugerida.id))}>
              <IconoSparkle width={15} height={15} />
              Sugerir (Est. {sugerida.id})
            </button>
          )}
        </div>
        {autoSugerir && sugerida && (
          <small className="ayuda">
            Sugerida: Estación {sugerida.id} ({sugerida.empleado}). Puedes cambiarla manualmente si lo prefieres.
          </small>
        )}

        <div className="fila-doble" style={{ marginTop: 18 }}>
          <div className="campo">
            <label>Placa del vehículo</label>
            <input value={placa} onChange={(e) => setPlaca(e.target.value)} placeholder="ABC-123" />
          </div>
          <div className="campo">
            <label>Cliente</label>
            <input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Nombre del cliente" />
          </div>
        </div>
      </div>

      <div className="tarjeta" style={{ background: 'linear-gradient(135deg, rgba(34,211,238,0.06), rgba(129,140,248,0.05))' }}>
        <div className="monto">
          <span style={{ color: 'var(--texto-suave)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <IconoDinero width={20} height={20} /> Monto a cobrar {elegidos.length > 1 ? `(${elegidos.length} servicios)` : ''}
          </span>
          <b>${total || '—'}</b>
        </div>
        <button className="principal" type="submit" disabled={elegidos.length === 0}>
          <IconoMas width={17} height={17} strokeWidth={2.4} />
          Registrar ticket
        </button>

        {mensaje && (
          <div className={mensaje.tipo === 'ok' ? 'alerta ok' : 'alerta error'}>
            {mensaje.tipo === 'ok' ? <IconoCheck width={18} height={18} /> : <IconoX width={18} height={18} />}
            {mensaje.texto}
          </div>
        )}
        {mensaje?.ticket && (
          <div className="acciones-ticket">
            <button type="button" className="secundario" onClick={() => imprimirTicket(mensaje.ticket, store.negocio)}>
              <IconoImpresora width={16} height={16} />
              Imprimir ticket #{mensaje.ticket.id}
            </button>
            <button type="button" className="secundario" onClick={() => compartirTicket(mensaje.ticket, store.negocio)}>
              <IconoCompartir width={16} height={16} />
              Compartir ticket
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
