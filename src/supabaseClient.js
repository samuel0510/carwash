import { createClient } from '@supabase/supabase-js';

const KEY_CFG = 'carwash-supabase';

export function getConfig() {
  try {
    const raw = localStorage.getItem(KEY_CFG);
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (c && c.url && c.anonKey) return c;
  } catch { /* ignorar */ }
  return null;
}

export function guardarConfig(url, anonKey) {
  localStorage.setItem(KEY_CFG, JSON.stringify({ url: url.trim().replace(/\/+$/, ''), anonKey: anonKey.trim() }));
}

export function borrarConfig() {
  localStorage.removeItem(KEY_CFG);
}

let cliente = null;
let clientePara = null;

export function getSupabase() {
  const cfg = getConfig();
  if (!cfg) { cliente = null; clientePara = null; return null; }
  if (!cliente || clientePara?.url !== cfg.url || clientePara?.anonKey !== cfg.anonKey) {
    try {
      cliente = createClient(cfg.url, cfg.anonKey);
      clientePara = cfg;
    } catch {
      cliente = null;
      clientePara = null;
    }
  }
  return cliente;
}

// Prueba la conexión leyendo la tabla estaciones
export async function probarConexion() {
  const sb = getSupabase();
  if (!sb) return { ok: false, error: 'Falta configurar URL y clave anónima.' };
  const { error } = await sb.from('estaciones').select('id').limit(1);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

// Carga el estado completo desde Supabase
export async function cargarDesdeSupabase() {
  const sb = getSupabase();
  if (!sb) return null;

  const [{ data: servicios, error: e1 }, { data: estaciones, error: e2 }] = await Promise.all([
    sb.from('servicios').select('*').order('id'),
    sb.from('estaciones').select('*').order('id')
  ]);
  if (e1) throw new Error('servicios: ' + e1.message);
  if (e2) throw new Error('estaciones: ' + e2.message);

  let tickets = [];
  let siguiente = 1;
  const { data: tks, error: e3 } = await sb.from('tickets').select('*').order('id', { ascending: false }).limit(5000);
  if (e3) throw new Error('tickets: ' + e3.message);
  tickets = (tks || []).map((t) => {
    const servicios = (t.detalles && t.detalles.length)
      ? t.detalles
      : [{ id: t.servicio_id, nombre: t.servicio_nombre, precio: Number(t.precio), duracion: null }];
    return {
      id: t.id,
      fecha: t.fecha,
      servicios,
      servicioId: t.servicio_id,
      servicioNombre: servicios.map((s) => s.nombre).join(' + '),
      precio: Number(t.precio),
      estacionId: t.estacion_id,
      estacionEmpleado: t.estacion_empleado,
      placa: t.placa,
      cliente: t.cliente
    };
  });
  siguiente = tickets.reduce((m, t) => Math.max(m, t.id), 0) + 1;

  return {
    estaciones: (estaciones || []).map((e) => ({ id: e.id, empleado: e.empleado })),
    servicios: (servicios || []).map((s) => ({ id: s.id, nombre: s.nombre, precio: Number(s.precio), duracion: s.duracion ?? null })),
    tickets,
    contadorTickets: siguiente - 1
  };
}

// Sincroniza la lista completa de servicios o estaciones (reemplazo total)
export async function reemplazarTabla(tabla, filas) {
  const sb = getSupabase();
  if (!sb) return { ok: false };
  const { error } = await sb.from(tabla).delete().neq('id', -1);
  if (error) return { ok: false, error: error.message };
  if (filas.length > 0) {
    const { error: e2 } = await sb.from(tabla).insert(filas);
    if (e2) return { ok: false, error: e2.message };
  }
  return { ok: true };
}

export function filaServicio(s) {
  return { id: s.id, nombre: s.nombre, precio: s.precio, duracion: s.duracion };
}

export function filaEstacion(e) {
  return { id: e.id, empleado: e.empleado };
}
