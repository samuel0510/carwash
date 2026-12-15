import { useState, useEffect, useCallback } from 'react';
import {
  getConfig, getSupabase, cargarDesdeSupabase,
  reemplazarTabla, filaServicio, filaEstacion
} from './supabaseClient.js';
import { NEGOCIO_POR_DEFECTO } from './imprimir.js';

const STORAGE_KEY = 'carwash-data-v1';
const NEGOCIO_KEY = 'carwash-negocio';

const initialData = () => ({
  estaciones: [
    { id: 1, empleado: 'Lavador 1' },
    { id: 2, empleado: 'Lavador 2' },
    { id: 3, empleado: 'Lavador 3' },
    { id: 4, empleado: 'Lavador 4' }
  ],
  servicios: [
    { id: 1, nombre: 'Lavado Básico', precio: 150, duracion: 20 },
    { id: 2, nombre: 'Lavado + Aspirado', precio: 250, duracion: 35 },
    { id: 3, nombre: 'Lavado Premium (motor + tapicería)', precio: 500, duracion: 75 },
    { id: 4, nombre: 'Encerado', precio: 400, duracion: 60 }
  ],
  tickets: [],
  contadorTickets: 0
});

function detectarPlataforma() {
  return typeof window !== 'undefined' && window.carwashAPI ? 'electron' : 'navegador';
}

async function cargarLocal() {
  const api = window.carwashAPI;
  // En Electron con nube activa, el archivo local es solo caché
  if (api && !getConfig()) {
    const data = await api.load();
    if (data) return normalizar(data);
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizar(JSON.parse(raw));
  } catch { /* ignorar */ }
  return initialData();
}

// Garantiza que todo ticket tenga el arreglo de servicios (compatibilidad)
function normalizar(data) {
  return {
    ...data,
    tickets: (data.tickets || []).map((t) => ({
      ...t,
      servicios: (t.servicios && t.servicios.length)
        ? t.servicios
        : [{ id: t.servicioId, nombre: t.servicioNombre, precio: t.precio, duracion: null }]
    }))
  };
}

function guardarLocal(data) {
  // Con nube, Supabase es la fuente de verdad y no se dejan datos en el navegador
  if (getConfig()) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch { /* ignorar */ }
  const api = window.carwashAPI;
  if (api) api.save(data);
}

export function useCarwashStore() {
  const [data, setData] = useState(null);
  const [plataforma] = useState(detectarPlataforma);
  const [modoNube, setModoNube] = useState(() => !!getConfig());
  const [errorNube, setErrorNube] = useState(null);
  const [cargandoNube, setCargandoNube] = useState(false);
  const [negocio, setNegocio] = useState(() => {
    try {
      const raw = localStorage.getItem(NEGOCIO_KEY);
      if (raw) return { ...NEGOCIO_POR_DEFECTO, ...JSON.parse(raw) };
    } catch { /* ignorar */ }
    return { ...NEGOCIO_POR_DEFECTO };
  });

  const actualizarNegocio = useCallback((cambios) => {
    setNegocio((n) => {
      const nuevo = { ...n, ...cambios };
      try { localStorage.setItem(NEGOCIO_KEY, JSON.stringify(nuevo)); } catch { /* ignorar */ }
      return nuevo;
    });
  }, []);

  const recargarDesdeNube = useCallback(async () => {
    if (!getConfig()) return;
    setCargandoNube(true);
    setErrorNube(null);
    try {
      const d = await cargarDesdeSupabase();
      if (d) setData(d);
    } catch (err) {
      setErrorNube(String(err.message || err));
    } finally {
      setCargandoNube(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      if (getConfig()) {
        try {
          const d = await cargarDesdeSupabase();
          if (d) { setData(d); return; }
        } catch (err) {
          setErrorNube(String(err.message || err));
        }
      }
      setData(await cargarLocal());
    })();
  }, []);

  // Caché local de respaldo
  useEffect(() => {
    if (!data) return;
    guardarLocal(data);
  }, [data]);

  const agregarTicket = useCallback((ticket) => {
    setData((d) => {
      const nuevoId = d.contadorTickets + 1;
      const fila = {
        id: nuevoId,
        ...ticket,
        fecha: ticket.fecha || new Date().toISOString(),
        servicios: ticket.servicios.map((s) => ({ ...s }))
      };
      const sb = getSupabase();
      if (sb) {
        sb.from('tickets').insert({
          id: nuevoId,
          fecha: fila.fecha,
          servicio_id: ticket.servicioId,
          servicio_nombre: ticket.servicioNombre,
          precio: ticket.precio,
          estacion_id: ticket.estacionId,
          estacion_empleado: ticket.estacionEmpleado,
          placa: ticket.placa,
          cliente: ticket.cliente,
          detalles: ticket.servicios
        }).then(({ error }) => {
          if (error) setErrorNube('No se pudo subir el ticket: ' + error.message);
        });
      }
      return {
        ...d,
        contadorTickets: nuevoId,
        tickets: [fila, ...d.tickets]
      };
    });
  }, []);

  const eliminarTicket = useCallback((id) => {
    setData((d) => ({ ...d, tickets: d.tickets.filter((t) => t.id !== id) }));
    const sb = getSupabase();
    if (sb) {
      sb.from('tickets').delete().eq('id', id).then(({ error }) => {
        if (error) setErrorNube('No se pudo eliminar en la nube: ' + error.message);
      });
    }
  }, []);

  const actualizarServicios = useCallback((servicios) => {
    setData((d) => ({ ...d, servicios }));
    if (getConfig()) {
      reemplazarTabla('servicios', servicios.map(filaServicio)).then((r) => {
        if (!r.ok) setErrorNube('Servicios no sincronizados: ' + (r.error || ''));
      });
    }
  }, []);

  const actualizarEstaciones = useCallback((estaciones) => {
    setData((d) => ({ ...d, estaciones }));
    if (getConfig()) {
      reemplazarTabla('estaciones', estaciones.map(filaEstacion)).then((r) => {
        if (!r.ok) setErrorNube('Estaciones no sincronizadas: ' + (r.error || ''));
      });
    }
  }, []);

  return {
    data, plataforma,
    negocio, actualizarNegocio,
    modoNube, errorNube, cargandoNube,
    recargarDesdeNube,
    activarNube: () => setModoNube(true),
    desactivarNube: () => setModoNube(false),
    agregarTicket, eliminarTicket, actualizarServicios, actualizarEstaciones
  };
}

// Sugiere la estación con menos tickets del día (reparto equitativo)
export function estacionSugerida(estaciones, tickets) {
  const hoy = new Date().toDateString();
  const conteo = {};
  estaciones.forEach((e) => (conteo[e.id] = 0));
  tickets.forEach((t) => {
    if (new Date(t.fecha).toDateString() === hoy && conteo[t.estacionId] !== undefined) {
      conteo[t.estacionId] += 1;
    }
  });
  let mejor = estaciones[0];
  let menor = Infinity;
  for (const e of estaciones) {
    if (conteo[e.id] < menor) {
      menor = conteo[e.id];
      mejor = e;
    }
  }
  return mejor;
}

export function resumenPorEstacion(estaciones, tickets, desdeISO, hastaISO) {
  const desde = desdeISO ? new Date(desdeISO + 'T00:00:00') : null;
  const hasta = hastaISO ? new Date(hastaISO + 'T23:59:59') : null;
  const filas = estaciones.map((e) => ({
    ...e,
    cantidad: 0,
    monto: 0,
    porServicio: {}
  }));
  const porId = {};
  filas.forEach((f) => (porId[f.id] = f));
  tickets.forEach((t) => {
    const f = new Date(t.fecha);
    if (desde && f < desde) return;
    if (hasta && f > hasta) return;
    const fila = porId[t.estacionId];
    if (!fila) return;
    fila.cantidad += 1;
    fila.monto += t.precio;
    (t.servicios && t.servicios.length ? t.servicios : [{ nombre: t.servicioNombre }]).forEach((s) => {
      fila.porServicio[s.nombre] = (fila.porServicio[s.nombre] || 0) + 1;
    });
  });
  return filas;
}
