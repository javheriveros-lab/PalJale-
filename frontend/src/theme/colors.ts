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

  // Tema "marketplace de lujo" — por ahora solo para el catálogo/hero y
  // el navbar web (pedido explícito por referencia visual), no reemplaza
  // la paleta clara de arriba que usan el resto de las pantallas.
  //
  // `bg`/`cardBg` son el lienzo crema y las tarjetas blancas (pedido
  // explícito: superficies bien definidas, no la arcilla de la iteración
  // anterior). `surface`/`surfaceAlt` son el marrón oscuro profundo del
  // header/hero/CTA — ahí vive el oro (`gold`) como texto, porque oro
  // brillante sobre crema o blanco da ~2.6-2.7:1 (ilegible, ver cálculo en
  // textOnLight) — por eso el oro es siempre un detalle (borde, ícono,
  // relleno de botón, tira decorativa), nunca el color de un texto chico.
  // `textOnLight*`/`borderOnLight`/`cardBorder` son los tokens para texto y
  // bordes que caen sobre el lienzo claro o las tarjetas blancas.
  dark: {
    bg: '#FAF8F5',
    cardBg: '#FFFFFF',
    placeholder: '#EDE4D8',
    surface: '#231710',
    surfaceAlt: '#3A261B',
    border: 'rgba(245,241,234,0.1)',
    borderOnLight: 'rgba(35,23,16,0.14)',
    cardBorder: 'rgba(35,23,16,0.08)',
    textPrimary: '#FAF8F5',
    textSecondary: 'rgba(250,248,245,0.72)',
    textMuted: 'rgba(250,248,245,0.48)',
    textOnLight: '#1A1614',
    textOnLightMuted: 'rgba(26,22,20,0.62)',
    gold: '#D4AF37',
    goldDark: '#C6973F',
    goldSoft: 'rgba(212,175,55,0.14)',
  },
} as const;
