# CarWash — Sistema de gestión por estaciones

Aplicación de escritorio (Electron + React) para registrar servicios de car wash,
asignar estaciones de lavado con reparto equitativo y calcular el pago por empleado.

## Cómo ejecutar

- **Instalador**: `release\CarWash Setup 1.0.0.exe` (instala la app en el equipo).
- **Portable**: `release\win-unpacked\CarWash.exe` (ejecuta directo, sin instalar).
- **Modo desarrollo**: `npm run dev:desktop` (requiere haber ejecutado `npm install`).

## Funciones

1. **Nuevo Ticket** — eliges el tipo de servicio, se muestra el monto, y se asigna
   la estación con menos tickets del día automáticamente (reparto equitativo),
   con la opción de cambiarla manualmente. Placa y cliente opcionales.
2. **Estaciones / Pagos** — cantidad de tickets y monto acumulado por estación
   con filtro de fechas, comisión configurable por ticket y exportación a CSV.
3. **Servicios** — agregar/editar/eliminar tipos de servicio (nombre, precio,
   duración) y estaciones con su empleado asignado.
4. **Historial** — todos los tickets registrados, con buscador y borrado.

## Persistencia de datos

En escritorio, los datos se guardan automáticamente en
`%APPDATA%\carwash-desktop\carwash-data.json` (se actualiza con cada cambio).
En navegador (modo dev sin Electron) se usa localStorage.

## Comandos

```
npm install        # instalar dependencias
npm run dev        # solo interfaz web (navegador)
npm run dev:desktop# interfaz + ventana Electron
npm run build      # compilar interfaz
npm run dist       # generar instalador .exe en release/
```

Nota: al compilar el instalador se desactivó la firma de código
(`signAndEditExecutable: false`) porque este equipo no tiene certificado ni
privilegios para los enlaces simbólicos de winCodeSign. El ejecutable funciona
normal; solo aparecerá la advertencia de "editor desconocido" al instalar.
