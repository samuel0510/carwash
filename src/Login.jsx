import React, { useState, useMemo } from 'react';
import {
  modoAuth, entrar, existeUsuarioLocal, crearUsuarioLocal,
  olvidarNubeEnEsteDispositivo, reiniciarAccesoLocal
} from './auth.js';
import { getConfig } from './supabaseClient.js';
import { IconoCarro, IconoUsuario, IconoCandado, IconoOjo, IconoOjoTachado, IconoSol, IconoLuna, IconoNube } from './Icons.jsx';
import './login.css';

// Números pseudoaleatorios fijos: las burbujas no cambian de lugar en cada render
function aleatorio(semilla) {
  let s = semilla;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function Burbujas({ cantidad = 22 }) {
  const burbujas = useMemo(() => {
    const r = aleatorio(7);
    return Array.from({ length: cantidad }, (_, i) => ({
      id: i,
      izq: r() * 100,
      tam: 8 + r() * 34,
      dur: 9 + r() * 12,
      retraso: -r() * 20,
      deriva: (r() - 0.5) * 80
    }));
  }, [cantidad]);
  return (
    <div className="lv-burbujas" aria-hidden="true">
      {burbujas.map((b) => (
        <span
          key={b.id}
          style={{
            left: `${b.izq}%`,
            width: b.tam,
            height: b.tam,
            animationDuration: `${b.dur}s`,
            animationDelay: `${b.retraso}s`,
            '--deriva': `${b.deriva}px`
          }}
        />
      ))}
    </div>
  );
}

function AutoSvg() {
  return (
    <svg className="lv-auto-svg" viewBox="0 0 224 96" aria-hidden="true">
      <defs>
        <linearGradient id="lvCarroceria" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
        <linearGradient id="lvVidrio" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity=".95" />
          <stop offset="100%" stopColor="#0c4a6e" stopOpacity=".85" />
        </linearGradient>
      </defs>
      <ellipse cx="112" cy="88" rx="96" ry="5" fill="rgba(2,6,23,.35)" />
      <path
        d="M16 70V59c0-6 4-10 11-11l33-5 21-16c4-3 9-4 14-4h45c6 0 11 2 15 6l15 15 25 4c8 1 13 6 13 13v9z"
        fill="url(#lvCarroceria)"
      />
      <path d="M86 31c2-2 5-3 8-3h8v16H70z" fill="url(#lvVidrio)" />
      <path d="M108 28h30c4 0 8 2 11 5l11 11h-52z" fill="url(#lvVidrio)" />
      <path d="M104 28v42" stroke="rgba(2,6,23,.25)" strokeWidth="2" />
      <path d="M30 56h170" stroke="rgba(255,255,255,.35)" strokeWidth="2" strokeLinecap="round" />
      <rect x="200" y="54" width="9" height="5" rx="2" fill="#fef9c3" />
      <rect x="14" y="56" width="6" height="5" rx="2" fill="#f87171" />
      {[58, 168].map((cx) => (
        <g key={cx} transform={`translate(${cx} 72)`}>
          <circle r="14" fill="#0f172a" />
          <circle r="7.5" fill="#cbd5e1" />
          <g className="lv-rin">
            <path d="M0-7V7M-7 0H7M-5-5L5 5M-5 5L5-5" stroke="#475569" strokeWidth="1.6" />
          </g>
        </g>
      ))}
    </svg>
  );
}

function Escena() {
  return (
    <div className="lv-escena" aria-hidden="true">
      <div className="lv-arco">
        {Array.from({ length: 6 }, (_, i) => <span key={i} className="lv-boquilla" />)}
      </div>
      <div className="lv-chorros">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="lv-chorro" style={{ animationDelay: `${-i * 0.17}s` }} />
        ))}
      </div>
      <div className="lv-cepillo izq" />
      <div className="lv-cepillo der" />
      <div className="lv-auto">
        <AutoSvg />
        <div className="lv-espuma">
          {Array.from({ length: 9 }, (_, i) => <span key={i} style={{ '--i': i }} />)}
        </div>
        <div className="lv-brillo" />
        <div className="lv-destellos">
          <span /><span /><span />
        </div>
      </div>
      <div className="lv-piso" />
    </div>
  );
}

function CampoClave({ valor, cambiar, placeholder, autoComplete, autoFocus }) {
  const [ver, setVer] = useState(false);
  return (
    <div className="lv-campo">
      <IconoCandado width={18} height={18} />
      <input
        type={ver ? 'text' : 'password'}
        value={valor}
        onChange={(e) => cambiar(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        required
      />
      <button
        type="button"
        className="lv-ver"
        onClick={() => setVer((v) => !v)}
        aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {ver ? <IconoOjoTachado width={18} height={18} /> : <IconoOjo width={18} height={18} />}
      </button>
    </div>
  );
}

export default function Login({ onEntrar, tema, setTema }) {
  const modo = modoAuth();
  const [creando, setCreando] = useState(() => modo === 'local' && !existeUsuarioLocal());
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [clave2, setClave2] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [sacudir, setSacudir] = useState(0);

  const host = useMemo(() => {
    try { return new URL(getConfig()?.url).host; } catch { return ''; }
  }, []);

  const fallar = (msg) => {
    setError(msg);
    setSacudir((n) => n + 1);
  };

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (creando) {
      if (clave !== clave2) return fallar('Las contraseñas no coinciden.');
    }
    setEnviando(true);
    try {
      if (creando) await crearUsuarioLocal(usuario, clave);
      const sesion = await entrar(usuario, clave, recordar);
      onEntrar(sesion);
    } catch (err) {
      fallar(err.message || 'No se pudo iniciar sesión.');
      setEnviando(false);
    }
  };

  const olvideLocal = () => {
    const ok = window.confirm(
      'Por seguridad, restablecer el acceso borra el usuario y los datos guardados en este dispositivo ' +
      '(tickets, servicios y estaciones locales). ¿Continuar?'
    );
    if (!ok) return;
    reiniciarAccesoLocal();
    setCreando(true);
    setUsuario(''); setClave(''); setClave2(''); setError('');
  };

  const salirDeNube = () => {
    const ok = window.confirm(
      'Este dispositivo dejará de estar conectado a la base de datos en la nube y pasará a modo local. ' +
      'Los datos en la nube no se borran. ¿Continuar?'
    );
    if (!ok) return;
    olvidarNubeEnEsteDispositivo();
    window.location.reload();
  };

  const titulo = creando ? 'Crea tu acceso' : 'Bienvenido';
  const subtitulo = creando
    ? 'Primera vez en este dispositivo: crea el usuario del administrador.'
    : modo === 'nube'
      ? 'Inicia sesión con tu cuenta del negocio.'
      : 'Ingresa para gestionar tickets y estaciones.';

  return (
    <div className="lv">
      <div className="lv-fondo" aria-hidden="true">
        <div className="lv-onda o1" />
        <div className="lv-onda o2" />
      </div>
      <Burbujas />

      <button
        type="button"
        className="lv-tema"
        onClick={() => setTema(tema === 'oscuro' ? 'claro' : 'oscuro')}
        aria-label="Cambiar tema"
      >
        {tema === 'oscuro' ? <IconoSol width={18} height={18} /> : <IconoLuna width={18} height={18} />}
      </button>

      <section className="lv-lado-escena">
        <div className="lv-marca">
          <span className="lv-logo"><IconoCarro width={26} height={26} strokeWidth={2} /></span>
          <div>
            <h1>CarWash</h1>
            <p>Brillo en cada estación</p>
          </div>
        </div>
        <Escena />
        <ul className="lv-beneficios">
          <li>Tickets con varios servicios</li>
          <li>Reparto equitativo por estación</li>
          <li>Pagos y comisiones al día</li>
        </ul>
      </section>

      <section className="lv-lado-form">
        <form key={sacudir} className={sacudir ? 'lv-tarjeta lv-sacudir' : 'lv-tarjeta'} onSubmit={enviar}>
          <span className="lv-tarjeta-logo"><IconoCarro width={30} height={30} strokeWidth={2} /></span>
          <h2>{titulo}</h2>
          <p className="lv-sub">{subtitulo}</p>

          {modo === 'nube' && host && (
            <div className="lv-nube"><IconoNube width={15} height={15} /> Conectado a {host}</div>
          )}

          <div className="lv-campo">
            <IconoUsuario width={18} height={18} />
            <input
              type={modo === 'nube' ? 'email' : 'text'}
              inputMode={modo === 'nube' ? 'email' : 'text'}
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              placeholder={modo === 'nube' ? 'Correo electrónico' : 'Usuario'}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              autoFocus
              required
            />
          </div>

          <CampoClave
            valor={clave}
            cambiar={setClave}
            placeholder="Contraseña"
            autoComplete={creando ? 'new-password' : 'current-password'}
          />
          {creando && (
            <CampoClave valor={clave2} cambiar={setClave2} placeholder="Repite la contraseña" autoComplete="new-password" />
          )}

          {modo === 'local' && !creando && (
            <label className="lv-recordar">
              <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />
              <span>Mantener sesión iniciada</span>
            </label>
          )}

          {error && <div className="lv-error" role="alert">{error}</div>}

          <button className="lv-boton" type="submit" disabled={enviando}>
            <span className="lv-boton-brillo" />
            {enviando ? <span className="lv-giro" aria-label="Cargando" /> : (creando ? 'Crear acceso y entrar' : 'Entrar')}
          </button>

          <div className="lv-pie">
            {modo === 'local' && !creando && (
              <button type="button" className="lv-enlace" onClick={olvideLocal}>Olvidé mi contraseña</button>
            )}
            {modo === 'nube' && (
              <>
                <span>Los usuarios se crean en Supabase → Authentication.</span>
                <button type="button" className="lv-enlace" onClick={salirDeNube}>Usar este dispositivo sin nube</button>
              </>
            )}
            {creando && <span>La contraseña debe tener al menos 6 caracteres.</span>}
          </div>
        </form>
      </section>
    </div>
  );
}
