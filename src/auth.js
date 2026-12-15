// Autenticación.
// - Modo nube (Supabase configurado): Supabase Auth con correo y contraseña. La base
//   de datos solo responde a usuarios autenticados (políticas RLS "to authenticated").
// - Modo local: usuario y contraseña guardados en este dispositivo, con la contraseña
//   derivada con PBKDF2. Bloquea la app en el equipo; no es seguridad de servidor.
import { getConfig, getSupabase, borrarConfig } from './supabaseClient.js';

const LOCAL_USUARIO_KEY = 'carwash-usuario-local';
const LOCAL_SESION_KEY = 'carwash-sesion-local';
const CACHE_DATOS_KEY = 'carwash-data-v1';
const ITERACIONES = 150000;

export const modoAuth = () => (getConfig() ? 'nube' : 'local');

// ---------- utilidades de cifrado ----------
const aHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const deHex = (hex) => new Uint8Array(hex.match(/.{2}/g).map((h) => parseInt(h, 16)));

async function derivar(clave, salHex, iteraciones = ITERACIONES) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: deHex(salHex), iterations: iteraciones },
    base,
    256
  );
  return aHex(bits);
}

// Comparación en tiempo constante
function iguales(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// ---------- modo local ----------
function leerUsuarioLocal() {
  try { return JSON.parse(localStorage.getItem(LOCAL_USUARIO_KEY) || 'null'); } catch { return null; }
}

export const existeUsuarioLocal = () => !!leerUsuarioLocal();

export async function crearUsuarioLocal(usuario, clave) {
  const nombre = usuario.trim();
  if (!nombre) throw new Error('Escribe un usuario.');
  if (clave.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
  const sal = aHex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await derivar(clave, sal);
  localStorage.setItem(LOCAL_USUARIO_KEY, JSON.stringify({ usuario: nombre, sal, hash, iteraciones: ITERACIONES }));
}

async function entrarLocal(usuario, clave, recordar) {
  const u = leerUsuarioLocal();
  if (!u) throw new Error('No hay un usuario creado en este dispositivo.');
  const hash = await derivar(clave, u.sal, u.iteraciones || ITERACIONES);
  const ok = iguales(hash, u.hash) && usuario.trim().toLowerCase() === u.usuario.toLowerCase();
  if (!ok) throw new Error('Usuario o contraseña incorrectos.');
  const sesion = JSON.stringify({ usuario: u.usuario });
  // "Recordarme": la sesión sobrevive al cerrar el navegador; si no, dura la pestaña
  if (recordar) localStorage.setItem(LOCAL_SESION_KEY, sesion);
  else sessionStorage.setItem(LOCAL_SESION_KEY, sesion);
  return { nombre: u.usuario, modo: 'local' };
}

function sesionLocal() {
  const raw = sessionStorage.getItem(LOCAL_SESION_KEY) || localStorage.getItem(LOCAL_SESION_KEY);
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    const u = leerUsuarioLocal();
    if (!u || s.usuario !== u.usuario) return null;
    return { nombre: s.usuario, modo: 'local' };
  } catch { return null; }
}

// ---------- API común ----------
export async function sesionActual() {
  if (modoAuth() === 'nube') {
    const sb = getSupabase();
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    const user = data?.session?.user;
    return user ? { nombre: user.email, modo: 'nube' } : null;
  }
  return sesionLocal();
}

export async function entrar(usuario, clave, recordar = true) {
  if (modoAuth() === 'nube') {
    const sb = getSupabase();
    const { data, error } = await sb.auth.signInWithPassword({ email: usuario.trim(), password: clave });
    if (error) {
      const msg = /invalid login credentials/i.test(error.message)
        ? 'Correo o contraseña incorrectos.'
        : /email not confirmed/i.test(error.message)
          ? 'Ese correo aún no está confirmado en Supabase.'
          : error.message;
      throw new Error(msg);
    }
    return { nombre: data.user.email, modo: 'nube' };
  }
  return entrarLocal(usuario, clave, recordar);
}

export async function salir() {
  if (modoAuth() === 'nube') {
    try { await getSupabase()?.auth.signOut(); } catch { /* ignorar */ }
    // En modo nube no se dejan copias de los datos en el dispositivo
    localStorage.removeItem(CACHE_DATOS_KEY);
  }
  sessionStorage.removeItem(LOCAL_SESION_KEY);
  localStorage.removeItem(LOCAL_SESION_KEY);
}

// Salida de emergencia desde el login de nube: olvida la conexión de este dispositivo
export function olvidarNubeEnEsteDispositivo() {
  borrarConfig();
  localStorage.removeItem(CACHE_DATOS_KEY);
  Object.keys(localStorage).filter((k) => k.startsWith('sb-')).forEach((k) => localStorage.removeItem(k));
}

// Modo local: borra el usuario (y con él el acceso). Los datos locales se borran también,
// para que "olvidé la contraseña" no sirva para ver los datos de otro.
export function reiniciarAccesoLocal() {
  localStorage.removeItem(LOCAL_USUARIO_KEY);
  localStorage.removeItem(LOCAL_SESION_KEY);
  sessionStorage.removeItem(LOCAL_SESION_KEY);
  localStorage.removeItem(CACHE_DATOS_KEY);
}
