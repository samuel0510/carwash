# 🚗 CarWash — Sistema de gestión por estaciones

Aplicación de escritorio y web (Electron + React) para registrar servicios de car wash,
asignar estaciones de lavado con reparto equitativo y calcular el pago por empleado.

**🌐 Versión web en línea**: https://samuel0510.github.io/carwash/
(se actualiza automáticamente con cada push a `main`)

## Cómo ejecutar

- **Web (desarrollo)**: `npm install` y luego `npm run dev` → abre en el navegador.
  Responsive: funciona en PC, tablet y celular.
- **Web (producción)**: `npm run build` genera la carpeta `dist/`, un sitio estático
  que se puede publicar en cualquier hosting (Netlify, Vercel, etc.).
- **Escritorio**: `npm run dist` genera el instalador en `release/`
  (`CarWash Setup 1.0.0.exe`).
- **Escritorio (desarrollo)**: `npm run dev:desktop`.

## Funciones

1. **Nuevo Ticket** — eliges el tipo de servicio, se muestra el monto, y se asigna
   la estación con menos tickets del día automáticamente (reparto equitativo),
   con opción de cambiarla manualmente. Placa y cliente opcionales.
2. **Estaciones / Pagos** — tickets y monto acumulado por estación con filtro de
   fechas, comisión configurable por ticket y exportación a CSV.
3. **Servicios** — catálogo editable (nombre, precio, duración) y estaciones con
   su empleado asignado.
4. **Historial** — todos los tickets con buscador.
5. **Base de datos (Supabase)** — dentro de la app (sección "Base de datos") se
   conecta un proyecto Supabase pegando la URL y la anon key. Con eso, todos los
   dispositivos comparten servicios, estaciones, tickets y reportes en tiempo real.
   El esquema SQL está en `supabase-schema.sql` (o se copia desde la propia app).

## Diseño

- Tema oscuro/claro conmutable con transición suave (se recuerda la preferencia).
- Glassmorphism: tarjetas translúcidas, fondo con resplandores animados.
- Iconografía SVG propia; paleta cian-índigo.
- Responsive completo: sidebar en escritorio, barra superior + navegación
  inferior tipo app en móvil.

## Persistencia

- **Con Supabase**: la nube es la fuente de verdad; cada ticket se sube al
  registrarlo.
- **Sin conexión configurada**: modo local (archivo JSON en Electron,
  localStorage en navegador).

## Comandos

```
npm install         # instalar dependencias
npm run dev         # interfaz web en desarrollo
npm run preview     # servir el build de producción
npm run dev:desktop # interfaz + ventana Electron
npm run build       # compilar interfaz (dist/)
npm run dist        # generar instalador .exe en release/
```

## Nota sobre el instalador

Se desactivó la firma de código (`signAndEditExecutable: false`) porque el equipo
de compilación no tiene certificado. El ejecutable funciona normal; Windows solo
mostrará la advertencia de "editor desconocido" al instalar.
