// Generador mínimo de archivos .xlsx sin dependencias.
// Un .xlsx es un ZIP con XML dentro; aquí se arma un ZIP sin compresión (STORE).

const enc = new TextEncoder();

// ---------- CRC32 ----------
const TABLA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = TABLA_CRC[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// ---------- ZIP (STORE) ----------
function zip(archivos) {
  const partes = [];
  const central = [];
  let offset = 0;

  for (const { nombre, datos } of archivos) {
    const nombreB = enc.encode(nombre);
    const crc = crc32(datos);
    const tam = datos.length;

    const local = new Uint8Array(30 + nombreB.length);
    const dv = new DataView(local.buffer);
    dv.setUint32(0, 0x04034b50, true); // firma local
    dv.setUint16(4, 20, true);         // versión
    dv.setUint16(6, 0x0800, true);     // flag UTF-8
    dv.setUint16(8, 0, true);          // método STORE
    dv.setUint16(10, 0, true);         // hora
    dv.setUint16(12, 0x21, true);      // fecha (1980-01-01)
    dv.setUint32(14, crc, true);
    dv.setUint32(18, tam, true);
    dv.setUint32(22, tam, true);
    dv.setUint16(26, nombreB.length, true);
    dv.setUint16(28, 0, true);
    local.set(nombreB, 30);

    const cen = new Uint8Array(46 + nombreB.length);
    const dc = new DataView(cen.buffer);
    dc.setUint32(0, 0x02014b50, true); // firma central
    dc.setUint16(4, 20, true);
    dc.setUint16(6, 20, true);
    dc.setUint16(8, 0x0800, true);
    dc.setUint16(10, 0, true);
    dc.setUint16(12, 0, true);
    dc.setUint16(14, 0x21, true);
    dc.setUint32(16, crc, true);
    dc.setUint32(20, tam, true);
    dc.setUint32(24, tam, true);
    dc.setUint16(28, nombreB.length, true);
    dc.setUint32(42, offset, true);
    cen.set(nombreB, 46);

    partes.push(local, datos);
    central.push(cen);
    offset += local.length + tam;
  }

  const tamCentral = central.reduce((s, c) => s + c.length, 0);
  const fin = new Uint8Array(22);
  const df = new DataView(fin.buffer);
  df.setUint32(0, 0x06054b50, true);
  df.setUint16(8, archivos.length, true);
  df.setUint16(10, archivos.length, true);
  df.setUint32(12, tamCentral, true);
  df.setUint32(16, offset, true);

  return new Blob([...partes, ...central, fin], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
}

// ---------- XML de la hoja ----------
const esc = (v) => String(v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

function columna(i) {
  let s = '';
  i += 1;
  while (i > 0) {
    const m = (i - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    i = Math.floor((i - 1) / 26);
  }
  return s;
}

// Estilos: 0 normal, 1 encabezado, 2 moneda, 3 total texto, 4 total moneda, 5 total número
const ESTILOS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00"/></numFmts>
<fonts count="3">
<font><sz val="11"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
<font><b/><sz val="11"/><name val="Calibri"/></font>
</fonts>
<fills count="4">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF0E7490"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFE0F2FE"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left/><right/><top style="thin"><color rgb="FF0E7490"/></top><bottom/><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="6">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="164" fontId="2" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
</cellXfs>
</styleSheet>`;

function celda(ref, valor, estilo) {
  if (valor === null || valor === undefined || valor === '') {
    return estilo ? `<c r="${ref}" s="${estilo}"/>` : '';
  }
  if (typeof valor === 'number' && Number.isFinite(valor)) {
    return `<c r="${ref}" s="${estilo}"><v>${valor}</v></c>`;
  }
  return `<c r="${ref}" s="${estilo}" t="inlineStr"><is><t xml:space="preserve">${esc(valor)}</t></is></c>`;
}

function hojaXML({ columnas, filas, total }) {
  const anchos = columnas.map((c) => `<col min="${c.i + 1}" max="${c.i + 1}" width="${c.ancho || 14}" customWidth="1"/>`).join('');
  const lineas = [];

  // Encabezado
  lineas.push(`<row r="1">${columnas.map((c) => celda(`${columna(c.i)}1`, c.titulo, 1)).join('')}</row>`);

  // Filas
  filas.forEach((fila, idx) => {
    const r = idx + 2;
    lineas.push(`<row r="${r}">${columnas.map((c) => celda(`${columna(c.i)}${r}`, fila[c.i], c.moneda ? 2 : 0)).join('')}</row>`);
  });

  // Total
  if (total) {
    const r = filas.length + 2;
    lineas.push(`<row r="${r}">${columnas.map((c) => {
      const v = total[c.i];
      const estilo = c.moneda ? 4 : (typeof v === 'number' ? 5 : 3);
      return celda(`${columna(c.i)}${r}`, v ?? '', estilo);
    }).join('')}</row>`);
  }

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<cols>${anchos}</cols>
<sheetData>${lineas.join('')}</sheetData>
</worksheet>`;
}

/**
 * Crea un libro .xlsx.
 * hojas: [{ nombre, columnas: [{titulo, ancho, moneda}], filas: [[...]], total: [...] }]
 */
export function crearXlsx(hojas) {
  const nombresHoja = hojas.map((h, i) => esc((h.nombre || `Hoja${i + 1}`).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31)));

  const archivos = [
    {
      nombre: '[Content_Types].xml',
      xml: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('\n')}
</Types>`
    },
    {
      nombre: '_rels/.rels',
      xml: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
    },
    {
      nombre: 'xl/workbook.xml',
      xml: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets>${nombresHoja.map((n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>
</workbook>`
    },
    {
      nombre: 'xl/_rels/workbook.xml.rels',
      xml: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('\n')}
<Relationship Id="rId${hojas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
    },
    { nombre: 'xl/styles.xml', xml: ESTILOS },
    ...hojas.map((h, i) => ({
      nombre: `xl/worksheets/sheet${i + 1}.xml`,
      xml: hojaXML({ ...h, columnas: h.columnas.map((c, j) => ({ ...c, i: j })) })
    }))
  ];

  return zip(archivos.map((a) => ({ nombre: a.nombre, datos: enc.encode(a.xml) })));
}

export function descargarBlob(blob, nombreArchivo) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
