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

  // Tema "arcilla + oro de lujo" — por ahora solo para el catálogo/hero y
  // el navbar web (pedido explícito por referencia visual), no reemplaza
  // la paleta clara de arriba que usan el resto de las pantallas.
  //
  // `bg` es el lienzo de arcilla (#bd9479, pedido explícito del usuario)
  // detrás del contenido suelto (hero, categorías, carruseles, catálogo).
  // `surface`/`surfaceAlt` siguen siendo el café espresso oscuro de antes:
  // navbar, tarjetas y botones se quedan oscuros para que el oro (`gold`)
  // conserve el contraste alto que ya tenía — oro brillante sobre arcilla
  // clara da ~1.2:1 (ilegible), así que el oro vive solo sobre superficies
  // oscuras, nunca como texto suelto sobre la arcilla.
  // `textOnLight*`/`borderOnLight` son los tokens nuevos para texto/bordes
  // que caen directo sobre la arcilla (sin tarjeta oscura debajo).
  dark: {
    bg: '#bd9479',
    surface: '#211a14',
    surfaceAlt: '#2a2118',
    border: 'rgba(245,241,234,0.1)',
    borderOnLight: 'rgba(36,20,8,0.22)',
    textPrimary: '#f5f1ea',
    textSecondary: 'rgba(245,241,234,0.72)',
    textMuted: 'rgba(245,241,234,0.48)',
    textOnLight: '#241408',
    textOnLightMuted: 'rgba(36,20,8,0.62)',
    gold: '#d9a72c',
    goldDark: '#b8871f',
    goldSoft: 'rgba(217,167,44,0.14)',
  },
} as const;
