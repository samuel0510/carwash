import React, { useState, useEffect } from 'react';
import { getConfig, guardarConfig, borrarConfig, probarConexion } from './supabaseClient.js';
import { SCHEMA_SQL } from './schemaSql.js';
import { IconoNube, IconoCheck, IconoX, IconoDescargar } from './Icons.jsx';
import { salir, olvidarNubeEnEsteDispositivo } from './auth.js';

export default function NubeView({ store }) {
  const [url, setUrl] = useState(() => getConfig()?.url || '');
  const [anonKey, setAnonKey] = useState(() => getConfig()?.anonKey || '');
  const [estado, setEstado] = useState(null); // {ok, texto}
  const [probando, setProbando] = useState(false);
  const [mostrarSQL, setMostrarSQL] = useState(false);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    const cfg = getConfig();
    if (cfg) { setUrl(cfg.url); setAnonKey(cfg.anonKey); }
  }, []);

  const conectar = async (e) => {
    e.preventDefault();
    if (!url.trim() || !anonKey.trim()) {
      setEstado({ ok: false, texto: 'Completa la URL y la clave anónima.' });
      return;
    }
    guardarConfig(url, anonKey);
    setProbando(true);
    setEstado(null);
    const r = await probarConexion();
    setProbando(false);
    if (r.ok) {
      if (store.modoNube) {
        // Ya había sesión en la nube: solo se actualizaron las credenciales
        await store.recargarDesdeNube();
        setEstado({ ok: true, texto: 'Credenciales actualizadas.' });
        return;
      }
      // Recién conectado: hay que entrar con un usuario de Supabase
      await salir();
      setEstado({ ok: true, texto: 'Conexión correcta. Ahora inicia sesión con un usuario creado en Supabase…' });
      setTimeout(() => window.location.reload(), 1800);
    } else {
      borrarConfig();
      setEstado({ ok: false, texto: r.error });
    }
  };

  const desconectar = async () => {
    if (!window.confirm('Este dispositivo pasará a modo local y se cerrará la sesión. Los datos en la nube no se borran. ¿Continuar?')) return;
    await salir();
    olvidarNubeEnEsteDispositivo();
    window.location.reload();
  };

  const sincronizar = async () => {
    const r = await store.recargarDesdeNube();
    if (r !== false) setEstado({ ok: true, texto: 'Datos actualizados desde la nube.' });
  };

  return (
    <div className="dos-col">
      <div className="tarjeta">
        <h3>
          <span className="con-icono"><IconoNube width={16} height={16} /></span>
          Conexión a Supabase
        </h3>

        {store.modoNube && (
          <div className="alerta ok" style={{ marginBottom: 16 }}>
            <IconoCheck width={18} height={18} />
            Conectado — los tickets se guardan en la nube y se comparten entre dispositivos.
          </div>
        )}
        {store.errorNube && (
          <div className="alerta error" style={{ marginBottom: 16 }}>
            <IconoX width={18} height={18} />
            {store.errorNube}
          </div>
        )}

        <form onSubmit={conectar}>
          <div className="campo">
            <label>URL del proyecto</label>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://xxxxx.supabase.co"
              spellCheck={false}
            />
          </div>
          <div className="campo">
            <label>Clave anónima (anon key)</label>
            <input
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              placeholder="eyJhbGciOiJI..."
              spellCheck={false}
            />
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="principal" type="submit" disabled={probando}>
              {probando ? 'Probando conexión…' : (store.modoNube ? 'Actualizar credenciales' : 'Conectar')}
            </button>
            {store.modoNube && (
              <>
                <button className="secundario" type="button" onClick={sincronizar}>
                  <IconoDescargar width={15} height={15} />
                  Sincronizar ahora
                </button>
                <button className="secundario" type="button" onClick={desconectar} style={{ color: 'var(--rojo)' }}>
                  <IconoX width={15} height={15} />
                  Desconectar
                </button>
              </>
            )}
          </div>
        </form>

        {estado && (
          <div className={estado.ok ? 'alerta ok' : 'alerta error'} style={{ marginTop: 14 }}>
            {estado.ok ? <IconoCheck width={18} height={18} /> : <IconoX width={18} height={18} />}
            {estado.texto}
          </div>
        )}
      </div>

      <div className="tarjeta">
        <h3>Pasos para crear la base de datos</h3>
        <ol className="pasos">
          <li>
            Entra en <b>supabase.com</b>, crea una cuenta gratuita y pulsa
            <b> New project</b>. Elige nombre y una contraseña de base de datos.
          </li>
          <li>
            Una vez creado, abre <b>SQL Editor</b> (icono de terminal, menú izquierdo),
            pega el contenido del archivo <b>supabase-schema.sql</b> de esta carpeta y pulsa <b>Run</b>.
          </li>
          <li>
            Crea los usuarios del negocio en <b>Authentication → Users → Add user → Create new user</b>,
            con correo y contraseña, y marca <b>Auto Confirm User</b>.
          </li>
          <li>
            En <b>Authentication → Sign In / Providers</b> desactiva <b>Allow new users to sign up</b>.
            Así nadie puede crearse una cuenta por su cuenta.
          </li>
          <li>
            Ve a <b>Project Settings → API</b>. Copia el <b>Project URL</b> y la
            <b> anon public key</b>, pégalos en el formulario de la izquierda y conecta.
            La app te pedirá iniciar sesión con uno de los usuarios creados.
          </li>
        </ol>

        <button
          className="secundario"
          onClick={() => {
            navigator.clipboard.writeText(SCHEMA_SQL).then(() => {
              setCopiado(true);
              setTimeout(() => setCopiado(false), 2500);
            });
          }}
        >
          <IconoDescargar width={15} height={15} />
          {copiado ? 'SQL copiado al portapapeles' : 'Copiar SQL del esquema'}
        </button>

        {copiado && (
          <div className="alerta ok" style={{ marginTop: 10 }}>
            <IconoCheck width={16} height={16} />
            Pégalo en el SQL Editor de Supabase y ejecuta Run.
          </div>
        )}

        {mostrarSQL && <pre className="sql-pre">{SCHEMA_SQL}</pre>}

        <small className="ayuda">
          Seguridad: la base de datos solo responde a usuarios que iniciaron sesión. La anon key sola
          no da acceso a los datos. Si ya habías creado la base con una versión anterior, vuelve a
          ejecutar el SQL: reemplaza las políticas antiguas de acceso anónimo.
        </small>
      </div>
    </div>
  );
}
