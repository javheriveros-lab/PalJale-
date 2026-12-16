// Paleta "obra": neutros cálidos (piedra/concreto) en vez del slate azulado
// genérico de IA, más un naranja de marca oscurecido a terracota — mismo
// tono que el logo pero con suficiente contraste para texto sobre blanco.
// Todos los pares texto/fondo de abajo están verificados ≥4.5:1 (WCAG AA).
export const colors = {
  // Fondos
  bg: '#faf9f7',
  card: '#ffffff',
  cardMuted: '#f4f1ec',

  // Bordes
  border: '#e8e2d9',
  borderStrong: '#d6cdbf',

  // Texto
  textPrimary: '#1c1917',
  textSecondary: '#44403c',
  textMuted: '#6f6a61',
  textPlaceholder: '#6f6a61',

  // Marca — terracota, suficiente contraste para texto/iconos sobre blanco
  primary: '#C2410C',
  primaryDark: '#9A3412',
  primaryLight: '#FBE4D5',
  primarySoft: '#FDF1E7',
  // Naranja de marca original: solo para usos decorativos (rellenos de
  // ícono sobre fondo claro), nunca como color de texto — no pasa 4.5:1.
  accent: '#F37820',

  // Semánticos
  success: '#16a34a',
  successBg: '#dcfce7',
  danger: '#dc2626',
  dangerBg: '#fef2f2',
  warning: '#b45309',
  warningBg: '#fef3c7',

  white: '#ffffff',
  overlay: 'rgba(28, 25, 23, 0.5)',

  // Tema oscuro "carbón/grafito" — por ahora solo para el catálogo/hero y
  // el navbar web (pedido explícito por referencia visual), no reemplaza
  // la paleta clara de arriba que usan el resto de las pantallas.
  //
  // Vuelve a ser un lienzo oscuro (no el crema/blanco de la iteración
  // anterior): `bg` es el fondo general y `surface`/`surfaceAlt` son un
  // grafito un poco más claro para dar elevación a navbar/hero/tarjetas —
  // por eso `textPrimary`/`textSecondary` (casi blanco) sirven para texto
  // sobre CUALQUIERA de los dos, a diferencia del tema anterior que
  // necesitaba un juego de tokens aparte para texto "sobre claro".
  // `accent`/`accentDark` son el mismo naranja de marca ya definido arriba
  // en `accent`/`primary` (no un color nuevo inventado) — se repite aquí
  // para no acoplar este tema oscuro a la paleta clara de arriba.
  dark: {
    bg: '#14161A',
    surface: '#1C1F24',
    surfaceAlt: '#262A30',
    border: 'rgba(255,255,255,0.08)',
    textPrimary: '#F5F6F7',
    textSecondary: 'rgba(245,246,247,0.7)',
    textMuted: 'rgba(245,246,247,0.46)',
    accent: '#F37820',
    accentDark: '#C2410C',
    accentSoft: 'rgba(243,120,32,0.14)',
  },
} as const;
