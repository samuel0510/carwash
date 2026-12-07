import React, { useState } from 'react';
import { IconoSpray, IconoEstacion, IconoPapelera, IconoMas, IconoImpresora, IconoCompartir } from './Icons.jsx';
import { htmlTicket, imprimirTicket, compartirTicket } from './imprimir.js';

const TICKET_EJEMPLO = {
  id: 123,
  fecha: new Date().toISOString(),
  estacionId: 2,
  estacionEmpleado: 'Lavador 2',
  placa: 'ABC-123',
  cliente: 'Cliente de prueba',
  servicios: [
    { nombre: 'Lavado Básico', precio: 150 },
    { nombre: 'Encerado', precio: 400 }
  ],
  precio: 550
};

function DatosNegocio({ store }) {
  const { negocio, actualizarNegocio } = store;
  const campo = (clave, etiqueta, placeholder) => (
    <div className="campo">
      <label>{etiqueta}</label>
      <input
        value={negocio[clave] || ''}
        placeholder={placeholder}
        onChange={(e) => actualizarNegocio({ [clave]: e.target.value })}
      />
    </div>
  );

  return (
    <div className="tarjeta">
      <h3>
        <span className="con-icono"><IconoImpresora width={16} height={16} /></span>
        Ticket impreso — datos del negocio
      </h3>
      <div className="dos-col">
        <div>
          {campo('nombre', 'Nombre del negocio', 'CarWash')}
          {campo('direccion', 'Dirección', 'Calle, número, ciudad')}
          <div className="fila-doble">
            {campo('telefono', 'Teléfono', '809-000-0000')}
            {campo('rnc', 'RNC / NIT (opcional)', '')}
          </div>
          {campo('mensaje', 'Mensaje al pie', '¡Gracias por su visita!')}
          <div className="acciones-ticket" style={{ marginTop: 0 }}>
            <button type="button" className="secundario" onClick={() => imprimirTicket(TICKET_EJEMPLO, negocio)}>
              <IconoImpresora width={15} height={15} />
              Imprimir ticket de prueba
            </button>
            <button type="button" className="secundario" onClick={() => compartirTicket(TICKET_EJEMPLO, negocio)}>
              <IconoCompartir width={15} height={15} />
              Compartir de prueba
            </button>
          </div>
          <small className="ayuda">
            "Imprimir" es para la impresora térmica de 80 mm. "Compartir" crea una imagen del ticket para
            enviarla por WhatsApp o guardarla (en PC se descarga). Estos datos se guardan en este dispositivo.
          </small>
        </div>
        <div className="ticket-preview" dangerouslySetInnerHTML={{ __html: htmlTicket(TICKET_EJEMPLO, negocio) }} />
      </div>
    </div>
  );
}

export default function ServiciosView({ store }) {
  const { data, actualizarServicios, actualizarEstaciones } = store;
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [duracion, setDuracion] = useState('');
  const [empleado, setEmpleado] = useState('');
  const [error, setError] = useState('');

  const agregarServicio = (e) => {
    e.preventDefault();
    if (!nombre.trim() || !precio) {
      setError('Nombre y precio son obligatorios.');
      return;
    }
    const nuevo = {
      id: Date.now(),
      nombre: nombre.trim(),
      precio: Number(precio),
      duracion: duracion ? Number(duracion) : null
    };
    actualizarServicios([...data.servicios, nuevo]);
    setNombre(''); setPrecio(''); setDuracion('');
    setError('');
  };

  const actualizarServicio = (id, campo, valor) => {
    actualizarServicios(
      data.servicios.map((s) => (s.id === id ? { ...s, [campo]: valor } : s))
    );
  };

  const eliminarServicio = (id) => {
    actualizarServicios(data.servicios.filter((s) => s.id !== id));
  };

  const agregarEstacion = (e) => {
    e.preventDefault();
    if (!empleado.trim()) return;
    const ids = data.estaciones.map((x) => x.id);
    const nuevoId = Math.max(0, ...ids) + 1;
    actualizarEstaciones([...data.estaciones, { id: nuevoId, empleado: empleado.trim() }]);
    setEmpleado('');
  };

  const renombrarEstacion = (id, valor) => {
    actualizarEstaciones(
      data.estaciones.map((x) => (x.id === id ? { ...x, empleado: valor } : x))
    );
  };

  return (
    <>
    <div className="dos-col">
      <div className="tarjeta">
        <h3>
          <span className="con-icono"><IconoSpray width={16} height={16} /></span>
          Tipos de servicio
        </h3>
        <div className="tabla-envoltura">
          <table className="tabla">
            <thead>
              <tr><th>Nombre</th><th>Precio ($)</th><th>Min</th><th /></tr>
            </thead>
            <tbody>
              {data.servicios.map((s) => (
                <tr key={s.id}>
                  <td>
                    <input value={s.nombre} onChange={(e) => actualizarServicio(s.id, 'nombre', e.target.value)} />
                  </td>
                  <td>
                    <input type="number" value={s.precio} onChange={(e) => actualizarServicio(s.id, 'precio', Number(e.target.value))} />
                  </td>
                  <td>
                    <input type="number" value={s.duracion || ''} onChange={(e) => actualizarServicio(s.id, 'duracion', e.target.value ? Number(e.target.value) : null)} />
                  </td>
                  <td>
                    <button className="peligro" onClick={() => eliminarServicio(s.id)} title="Eliminar servicio">
                      <IconoPapelera width={15} height={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={agregarServicio} className="form-inline">
          <input placeholder="Nuevo servicio" value={nombre} onChange={(e) => setNombre(e.target.value)} />
          <input type="number" placeholder="Precio" value={precio} onChange={(e) => setPrecio(e.target.value)} style={{ maxWidth: 110 }} />
          <input type="number" placeholder="Min" value={duracion} onChange={(e) => setDuracion(e.target.value)} style={{ maxWidth: 90 }} />
          <button className="principal" type="submit">
            <IconoMas width={16} height={16} strokeWidth={2.4} />
            Agregar
          </button>
        </form>
        {error && <div className="alerta error">{error}</div>}
      </div>

      <div className="tarjeta">
        <h3>
          <span className="con-icono"><IconoEstacion width={16} height={16} /></span>
          Estaciones y empleados
        </h3>
        <div className="tabla-envoltura">
          <table className="tabla">
            <thead><tr><th>Nº</th><th>Empleado asignado</th></tr></thead>
            <tbody>
              {data.estaciones.map((e) => (
                <tr key={e.id}>
                  <td><span className="badge-est"><IconoEstacion width={13} height={13} /> {e.id}</span></td>
                  <td>
                    <input value={e.empleado} onChange={(ev) => renombrarEstacion(e.id, ev.target.value)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form onSubmit={agregarEstacion} className="form-inline">
          <input placeholder="Empleado para la nueva estación" value={empleado} onChange={(e) => setEmpleado(e.target.value)} />
          <button className="principal" type="submit">
            <IconoMas width={16} height={16} strokeWidth={2.4} />
            Agregar estación
          </button>
        </form>
      </div>
    </div>
    <DatosNegocio store={store} />
    </>
  );
}
