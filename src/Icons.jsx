import React from 'react';

const base = (props) => ({
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  ...props
});

export const IconoTicket = (p) => (
  <svg {...base(p)}>
    <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1a2 2 0 0 0 0 4v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2 2 0 0 0 0-4V9z" />
    <path d="M13 7v2M13 11v2M13 15v2" strokeDasharray="2 2" />
  </svg>
);

export const IconoGrafica = (p) => (
  <svg {...base(p)}>
    <path d="M3 3v18h18" />
    <rect x="7" y="12" width="3" height="6" rx="1" />
    <rect x="12" y="8" width="3" height="10" rx="1" />
    <rect x="17" y="5" width="3" height="13" rx="1" />
  </svg>
);

export const IconoSpray = (p) => (
  <svg {...base(p)}>
    <path d="M9 8h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z" />
    <path d="M12 8V5M12 5a2 2 0 0 1 2-2h1" />
    <path d="M7 12h10M7 16h10" opacity=".5" />
    <path d="M19 6l2-2M19 9h2M19 3l1-1" opacity=".8" />
  </svg>
);

export const IconoHistorial = (p) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 3" />
  </svg>
);

export const IconoCarro = (p) => (
  <svg {...base(p)}>
    <path d="M5 16l1.5-4.5A2 2 0 0 1 8.4 10h7.2a2 2 0 0 1 1.9 1.5L19 16" />
    <path d="M4 16h16v3a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-1H8v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-3z" />
    <circle cx="7.5" cy="16" r=".5" fill="currentColor" />
    <circle cx="16.5" cy="16" r=".5" fill="currentColor" />
  </svg>
);

export const IconoMas = (p) => (
  <svg {...base(p)}><path d="M12 5v14M5 12h14" /></svg>
);

export const IconoLupa = (p) => (
  <svg {...base(p)}><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" /></svg>
);

export const IconoPapelera = (p) => (
  <svg {...base(p)}>
    <path d="M4 7h16M10 11v6M14 11v6" />
    <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" />
    <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
  </svg>
);

export const IconoDescargar = (p) => (
  <svg {...base(p)}><path d="M12 3v12M7 10l5 5 5-5" /><path d="M4 19h16" /></svg>
);

export const IconoDinero = (p) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M14.5 9a3 3 0 0 0-2.5-1.3c-1.4 0-2.5.8-2.5 2s1.1 1.8 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2A3 3 0 0 1 9.5 15" />
    <path d="M12 6.5v11" />
  </svg>
);

export const IconoEstacion = (p) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v10M9 10.5h6a1.5 1.5 0 0 1 0 3H9.5a1.5 1.5 0 0 0 0 3H15" opacity=".9" />
  </svg>
);

export const IconoUsuario = (p) => (
  <svg {...base(p)}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20.5c1.4-3.6 4.4-5.5 8-5.5s6.6 1.9 8 5.5" />
  </svg>
);

export const IconoCandado = (p) => (
  <svg {...base(p)}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    <path d="M12 14.5v2.5" />
  </svg>
);

export const IconoOjo = (p) => (
  <svg {...base(p)}>
    <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const IconoOjoTachado = (p) => (
  <svg {...base(p)}>
    <path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.4M6.3 6.9A16.4 16.4 0 0 0 2.5 12s3.5 6.5 9.5 6.5a9 9 0 0 0 4.4-1.1" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" />
  </svg>
);

export const IconoSalir = (p) => (
  <svg {...base(p)}>
    <path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14" />
    <path d="M10 16.5L5.5 12 10 7.5M5.5 12H15" />
  </svg>
);

export const IconoCompartir = (p) => (
  <svg {...base(p)}>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1" />
  </svg>
);

export const IconoImpresora = (p) => (
  <svg {...base(p)}>
    <path d="M7 8V3.5h10V8" />
    <rect x="3.5" y="8" width="17" height="8.5" rx="2" />
    <path d="M7 13.5h10V21H7z" />
    <path d="M17 11h.01" strokeWidth="2.4" />
  </svg>
);

export const IconoCalendario = (p) => (
  <svg {...base(p)}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
    <path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" strokeWidth="2.4" />
  </svg>
);

export const IconoExcel = (p) => (
  <svg {...base(p)}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z" />
    <path d="M14 3v5h5" />
    <path d="M9 12l4 5M13 12l-4 5" />
  </svg>
);

export const IconoNube = (p) => (
  <svg {...base(p)}>
    <path d="M17.5 18a4.5 4.5 0 0 0 .3-9 6 6 0 0 0-11.4-1.6A4 4 0 0 0 7 18h10.5z" />
    <path d="M12 21v-6M9.5 17.5L12 15l2.5 2.5" opacity=".7" />
  </svg>
);

export const IconoSol = (p) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="4.4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19" />
  </svg>
);

export const IconoLuna = (p) => (
  <svg {...base(p)}>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
  </svg>
);

export const IconoCheck = (p) => (
  <svg {...base(p)}><path d="M4 12.5l5 5L20 7" /></svg>
);

export const IconoX = (p) => (
  <svg {...base(p)}><path d="M6 6l12 12M18 6L6 18" /></svg>
);

export const IconoSparkle = (p) => (
  <svg {...base(p)}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
    <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" opacity=".6" />
  </svg>
);
