import React, { useState, useEffect } from 'react';
import { useCarwashStore, resumenPorEstacion } from './store.js';
import TicketForm from './TicketForm.jsx';
import EstacionesView from './EstacionesView.jsx';
import ServiciosView from './ServiciosView.jsx';
import HistorialView from './HistorialView.jsx';
import { IconoTicket, IconoGrafica, IconoSpray, IconoHistorial, IconoCarro, IconoDinero, IconoSol, IconoLuna, IconoNube } from './Icons.jsx';
import NubeView from './NubeView.jsx';
import Login from './Login.jsx';
import { sesionActual, salir } from './auth.js';
import { IconoSalir, IconoUsuario } from './Icons.jsx';

const VISTAS = [
  { id: 'ticket', nombre: 'Nuevo Ticket', corto: 'Ticket', icono: IconoTicket },
  { id: 'estaciones', nombre: 'Estaciones', corto: 'Estacs.', icono: IconoGrafica },
  { id: 'servicios', nombre: 'Servicios', corto: 'Servic.', icono: IconoSpray },
  { id: 'historial', nombre: 'Historial', corto: 'Hist.', icono: IconoHistorial },
  { id: 'nube', nombre: 'Base de datos', corto: 'Nube', icono: IconoNube }
];

const SUBTITULOS = {
  ticket: 'Registra el servicio del cliente y asigna la estación con reparto equitativo.',
  estaciones: 'Tickets y montos por estación para calcular el pago de cada empleado.',
  servicios: 'Administra los servicios, precios, estaciones y los datos del ticket impreso.',
  historial: 'Consulta y busca todos los tickets registrados.',
  nube: 'Conecta la app a una base de datos Supabase para compartir datos entre dispositivos.'
};

export default function App() {
  const [tema, setTema] = useState(() => localStorage.getItem('carwash-tema') || 'oscuro');
  const [sesion, setSesion] = useState(undefined); // undefined = comprobando

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    localStorage.setItem('carwash-tema', tema);
  }, [tema]);

  useEffect(() => {
    sesionActual().then((s) => setSesion(s || null)).catch(() => setSesion(null));
  }, []);

  if (sesion === undefined) return <div className="cargando">Cargando…</div>;
  if (!sesion) return <Login onEntrar={setSesion} tema={tema} setTema={setTema} />;

  const cerrarSesion = async () => {
    await salir();
    setSesion(null);
  };

  return <Panel usuario={sesion} onSalir={cerrarSesion} tema={tema} setTema={setTema} />;
}

function Panel({ usuario, onSalir, tema, setTema }) {
  const store = useCarwashStore();
  const [vista, setVista] = useState('ticket');

  if (!store.data) return <div className="cargando">Cargando…</div>;

  const { data } = store;
  const hoy = new Date();
  const iso = (d) => d.toISOString().slice(0, 10);
  const resumenHoy = resumenPorEstacion(data.estaciones, data.tickets, iso(hoy), iso(hoy));
  const ticketsHoy = data.tickets.filter((t) => new Date(t.fecha).toDateString() === hoy.toDateString());
  const totalHoy = ticketsHoy.reduce((s, t) => s + t.precio, 0);
  const activa = VISTAS.find((v) => v.id === vista);

  return (
    <div className="app">
      <div className="fondo">
        <div className="blob b1" />
        <div className="blob b2" />
      </div>

      {/* ===== Barra superior (solo móvil) ===== */}
      <header className="barra-movil">
        <div className="marca-min">
          <span className="logo-icono-min"><IconoCarro width={19} height={19} strokeWidth={2} /></span>
          <b>CarWash</b>
        </div>
        <div className="stats-movil">
          <span className="chip"><IconoTicket width={13} height={13} /> {ticketsHoy.length} hoy</span>
          <span className="chip verde"><IconoDinero width={13} height={13} /> ${totalHoy}</span>
          <button className="tema-switch tema-switch-min" onClick={() => setTema(tema === 'oscuro' ? 'claro' : 'oscuro')} title="Cambiar tema">
            {tema === 'oscuro' ? <IconoSol width={15} height={15} /> : <IconoLuna width={15} height={15} />}
          </button>
          <button className="tema-switch tema-switch-min" onClick={onSalir} title={`Cerrar sesión (${usuario.nombre})`} aria-label="Cerrar sesión">
            <IconoSalir width={15} height={15} />
          </button>
        </div>
      </header>

      {/* ===== Sidebar (solo escritorio) ===== */}
      <aside className="sidebar">
        <div className="marca">
          <div className="logo-icono"><IconoCarro width={24} height={24} strokeWidth={2} /></div>
          <div>
            <h1>CarWash</h1>
            <small>Gestión</small>
          </div>
        </div>

        <nav className="menu">
          {VISTAS.map((v) => {
            const Icono = v.icono;
            return (
              <button
                key={v.id}
                className={vista === v.id ? 'activa' : ''}
                onClick={() => setVista(v.id)}
              >
                <Icono />
                <span>{v.nombre}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="usuario-chip" title={usuario.nombre}>
            <span className="usuario-avatar"><IconoUsuario width={16} height={16} /></span>
            <span className="usuario-nombre">{usuario.nombre}</span>
            <button type="button" onClick={onSalir} title="Cerrar sesión" aria-label="Cerrar sesión">
              <IconoSalir width={16} height={16} />
            </button>
          </div>
          <button
            type="button"
            className="tema-switch"
            onClick={() => setTema(tema === 'oscuro' ? 'claro' : 'oscuro')}
            title={tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            <span className={tema === 'claro' ? 'tema-opcion activa' : 'tema-opcion'}>
              <IconoSol width={16} height={16} />
            </span>
            <span className={tema === 'oscuro' ? 'tema-opcion activa' : 'tema-opcion'}>
              <IconoLuna width={16} height={16} />
            </span>
            <span className={tema === 'oscuro' ? 'tema-perilla der' : 'tema-perilla izq'} />
          </button>

          <div className="tarjeta-mini">
            <IconoTicket width={22} height={22} style={{ color: 'var(--acento)', flexShrink: 0 }} />
            <div>
              <div className="num">{ticketsHoy.length}</div>
              <div className="eti">Tickets hoy</div>
            </div>
          </div>
          <div className="tarjeta-mini">
            <IconoDinero width={22} height={22} style={{ color: 'var(--verde)', flexShrink: 0 }} />
            <div>
              <div className="num">${totalHoy}</div>
              <div className="eti">Caja de hoy</div>
            </div>
          </div>
        </div>
      </aside>

      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
        <main className="contenido" key={vista}>
          <div className="cabecera-vista">
            <h2>{activa.nombre}</h2>
            <p>{SUBTITULOS[vista]}</p>
          </div>

          {vista === 'ticket' && <TicketForm store={store} />}
          {vista === 'estaciones' && <EstacionesView store={store} resumenHoy={resumenHoy} />}
          {vista === 'servicios' && <ServiciosView store={store} />}
          {vista === 'historial' && <HistorialView store={store} />}
          {vista === 'nube' && <NubeView store={store} />}
        </main>

        <footer className="pie">
          {store.modoNube
            ? '☁ Sincronizado con Supabase — los datos se comparten entre dispositivos'
            : store.plataforma === 'electron'
              ? 'Modo local: datos guardados en este equipo'
              : 'Modo local: datos guardados en este navegador'}
        </footer>
      </div>

      {/* ===== Navegación inferior (solo móvil) ===== */}
      <nav className="menu-movil">
        {VISTAS.map((v) => {
          const Icono = v.icono;
          return (
            <button
              key={v.id}
              className={vista === v.id ? 'activa' : ''}
              onClick={() => setVista(v.id)}
            >
              <Icono width={21} height={21} />
              <span>{v.corto}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
