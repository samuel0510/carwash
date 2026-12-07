// Prueba: genera un .xlsx con el mismo código de la app y lo guarda en disco
import { writeFileSync } from 'node:fs';
import { crearXlsx } from '../src/excel.js';

const blob = crearXlsx([
  {
    nombre: 'Pagos por estación',
    columnas: [
      { titulo: 'Estación', ancho: 11 },
      { titulo: 'Empleado', ancho: 22 },
      { titulo: 'Tickets', ancho: 10 },
      { titulo: 'Monto', ancho: 14, moneda: true },
      { titulo: 'Comisión (10% del monto)', ancho: 24, moneda: true },
      { titulo: 'Servicios realizados', ancho: 50 }
    ],
    filas: [
      [1, 'José Pérez', 2, 700, 70, 'Lavado Básico x2, Encerado x1'],
      [2, 'Ana & <Luis>', 1, 250, 25, 'Lavado + Aspirado x1']
    ],
    total: ['TOTAL', '', 3, 950, 95, '']
  },
  {
    nombre: 'Detalle de tickets',
    columnas: [{ titulo: 'Ticket' }, { titulo: 'Servicios', ancho: 40 }, { titulo: 'Monto', moneda: true }],
    filas: [[1, 'Lavado Básico + Encerado', 550], [2, 'Lavado Básico', 150]],
    total: ['TOTAL', '2 tickets', 700]
  }
]);

const buf = Buffer.from(await blob.arrayBuffer());
writeFileSync('prueba-reporte.xlsx', buf);
console.log('OK bytes=' + buf.length);
