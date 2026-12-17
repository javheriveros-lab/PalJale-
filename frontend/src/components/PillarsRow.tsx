import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { colors, spacing, radii, shadows, fonts } from '../theme';
import { Category } from '../types/models';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;
const GAP = spacing.md;
const CONTAINER_PADDING = spacing.lg;

// Debe coincidir con el maxWidth de contentInner en WebAppShell.tsx: ese
// contenedor centra y recorta el contenido a 1280px en monitores anchos,
// así que el ancho real disponible para esta fila NUNCA es el ancho total
// de la ventana. Calcular el tamaño de tarjeta con el ancho de ventana
// completo (en vez de este tope) producía tarjetas más anchas que el
// contenedor real y la fila terminaba envolviendo a 2-3 líneas.
const MAX_CONTENT_WIDTH = 1280;

export type CategoryCounts = Record<string, { count: number; min_price_mxn: number | null }>;

// Los 5 pilares reales del catálogo. "Transporte" es una categoría real del
// backend (Category la admite y /api/products la filtra igual que las
// demás) — no una casilla decorativa sin función detrás.
const PILLARS: { category: Category; label: string; description: string; unitWord: string; image: any }[] = [
  { category: 'maquinaria', label: 'Maquinaria', description: 'Pesada y compacta', unitWord: 'equipos', image: require('../../assets/images/categories/maquinaria-excavadoras.jpg') },
  { category: 'herramientas', label: 'Herramientas', description: 'Eléctrica y manual', unitWord: 'equipos', image: require('../../assets/images/categories/herramientas-herramienta-electrica.jpg') },
  { category: 'personal', label: 'Personal', description: 'Oficios y operadores', unitWord: 'profesionales', image: require('../../assets/images/categories/personal-ingenieros.jpg') },
  { category: 'transporte', label: 'Transporte', description: 'Carga y traslado', unitWord: 'unidades', image: require('../../assets/images/categories/maquinaria-camiones.jpg') },
  { category: 'materiales', label: 'Materiales', description: 'Para toda la obra', unitWord: 'productos', image: require('../../assets/images/categories/materiales-cemento-arena-grava.jpg') },
];

// Mismas subcategorías reales que antes vivían en SubcategoryGrid (ahora
// retirado): aquí solo se usan como etiquetas de una lista horizontal, no
// como filtro independiente — el backend no tiene un campo "subcategoría",
// así que un clic en cualquiera de estas píldoras filtra por la categoría
// real del pilar (igual que tocar el pilar), nunca una categoría inventada.
const SUBCATEGORIES: Partial<Record<Category, string[]>> = {
  maquinaria: ['Camiones', 'Excavadoras y más', 'Plantas de concreto', 'Taladradoras y perforadoras', 'Andamios', 'Bulldozers', 'Compactadoras'],
  herramientas: ['Demolición', 'Equipo de seguridad', 'Herramienta eléctrica', 'Medición y precisión', 'Herramienta manual'],
  personal: ['Ingenieros', 'Arquitectos', 'Electricista', 'Maquinistas', 'Soldadores y cerrajeros', 'Albañiles', 'Carpinteros', 'Plomeros', 'Trabajos en alturas', 'Ayudante general'],
  materiales: ['Paneles y tablarroca', 'Tubos y conexiones', 'Pisos y terminados', 'Material eléctrico e hidráulico', 'Cemento, arena y grava', 'Ladrillo, bloque y madera', 'Impermeabilizantes y pinturas'],
  // "transporte" no tiene subcategorías reales todavía (categoría nueva, sin
  // publicaciones reales aún) — se omite a propósito, no se inventa ninguna.
};

// Alto fijo del cuerpo (etiqueta + descripción + conteo) en px: con esto el
// alto total de la tarjeta queda 100% determinista (photoHeight + BODY_HEIGHT),
// igual para las 5, sin depender de que el grid/flex "adivine" la altura.
const BODY_HEIGHT = 74;

// Foto alargada (más alta que ancha) para que los 5 pilares se lean como
// columnas, no como tarjetas de producto estándar.
const PHOTO_RATIO = 1.35;

// Alto máximo reservado para la barra de subcategorías (colapsa a 0 cuando
// no hay ninguna activa) — animado por CSS, nunca por mount/unmount brusco,
// para que aparecer/desaparecer no "brinque" ni desplace el resto de golpe.
const BAR_MAX_HEIGHT = 120;
// Demora antes de cerrar al salir de un pilar o píldora: si el cursor va
// del pilar hacia la barra de abajo, este margen evita que se cierre a
// medio camino (el mismo patrón que cualquier menú de hover).
const CLOSE_DELAY_MS = 150;

interface Props {
  selected: Category | null;
  onSelectCategory: (category: Category) => void;
  onSeeAll?: () => void;
  counts: CategoryCounts | null;
  total: number | null;
}

export default function PillarsRow({ selected, onSelectCategory, onSeeAll, counts, total }: Props) {
  const { width } = useWindowDimensions();
  // Los 5 pilares siempre van en una sola hilera, en cualquier ancho de
  // pantalla (antes caían a 3 o 2 columnas por debajo de 980px) — la
  // tarjeta angosta y alargada resultante refuerza el look de "columna".
  const columns = PILLARS.length;

  // Ancho y alto de cada tarjeta calculados en px, exactos, para web y
  // nativo por igual — nada de CSS Grid ni de flex "stretch" adivinando el
  // alto. Antes el grid dependía de que el alto de la fila se calculara
  // igual para las 5 celdas y de que aspectRatio se resolviera igual en
  // las 5 imágenes; en la práctica una tarjeta (Personal) salía más alta
  // que las demás y su etiqueta quedaba fuera del panel gris. Con un alto
  // fijo (fotoHeight + BODY_HEIGHT) no hay forma de que varíen entre sí.
  // PHOTO_RATIO > 1 = foto más alta que ancha ("alargada", como una
  // columna/pilar) — es la forma la que jerarquiza visualmente los 5
  // pilares, no el tamaño (los 5 comparten exactamente el mismo estilo).
  const containerWidth = Math.min(width, MAX_CONTENT_WIDTH);
  const tileWidth = (containerWidth - CONTAINER_PADDING * 2 - GAP * (columns - 1)) / columns;
  const photoHeight = tileWidth * PHOTO_RATIO;
  const cardHeight = photoHeight + BODY_HEIGHT;

  // Categoría "en preview" por hover/foco — independiente de la categoría
  // realmente seleccionada (selected, que viene del padre y filtra el
  // catálogo). Si no hay preview activo, se muestra la barra de la
  // categoría seleccionada (si tiene subcategorías); así tocar un pilar en
  // móvil (sin hover) también deja visible su lista horizontal.
  const [previewCategory, setPreviewCategory] = useState<Category | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const openPreview = useCallback((category: Category) => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setPreviewCategory(category);
  }, []);

  const scheduleClosePreview = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setPreviewCategory(null), CLOSE_DELAY_MS);
  }, []);

  const displayCategory = previewCategory ?? selected;
  const subcats = displayCategory ? SUBCATEGORIES[displayCategory] ?? [] : [];
  const barOpen = subcats.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Pilares del sector</Text>
        {onSeeAll && (
          <Pressable
            onPress={onSeeAll}
            style={({ hovered, pressed }: any) => [styles.seeAll, hovered && styles.seeAllHovered, pressed && styles.seeAllPressed]}
          >
            <Text style={styles.seeAllText}>
              Ver todo el catálogo{total != null ? ` (${total.toLocaleString('es-MX')})` : ''}
            </Text>
          </Pressable>
        )}
      </View>
      <View style={styles.row}>
        {PILLARS.map((pillar) => {
          const active = selected === pillar.category;
          const stat = counts?.[pillar.category];
          return (
            <Pressable
              key={pillar.category}
              onPress={() => {
                onSelectCategory(pillar.category);
                openPreview(pillar.category);
              }}
              onHoverIn={() => openPreview(pillar.category)}
              onHoverOut={scheduleClosePreview}
              onFocus={() => openPreview(pillar.category)}
              onBlur={scheduleClosePreview}
              style={({ pressed }: any) => [
                { width: tileWidth },
                styles.tile,
                pressed && styles.tilePressed,
              ]}
            >
              {({ hovered }: any) => (
                <View style={[
                  styles.card,
                  { height: cardHeight },
                  active && styles.cardActive,
                  IS_WEB && hovered && !active && styles.cardHovered,
                ]}>
                  {/* Nada de texto sobre la foto: toda la etiqueta y la
                      descripción viven en el panel sólido de abajo, para que
                      siempre tengan contraste garantizado. */}
                  <Image source={pillar.image} style={[styles.photo, { height: photoHeight }]} resizeMode="cover" />
                  {/* Alto fijo (BODY_HEIGHT), no flex:1 — así el reparto entre
                      foto y panel gris es idéntico en las 5 tarjetas sin
                      depender de que el motor de layout "adivine" el alto. */}
                  <View style={styles.body}>
                    <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>{pillar.label}</Text>
                    <Text style={styles.description} numberOfLines={1}>{pillar.description}</Text>
                    {/* Conteo real calculado en el backend (no cifras de ejemplo) — si
                        aún no cargó o la categoría no tiene productos, no se muestra
                        un número inventado para rellenar el hueco. */}
                    {stat && stat.count > 0 ? (
                      <Text style={styles.caption} numberOfLines={1}>
                        {stat.count.toLocaleString('es-MX')} {pillar.unitWord}
                        {stat.min_price_mxn != null ? ` · Desde $${stat.min_price_mxn.toLocaleString('es-MX')} MXN` : ''}
                      </Text>
                    ) : (
                      <Text style={styles.caption} numberOfLines={1}>
                        {counts ? 'Próximamente' : ' '}
                      </Text>
                    )}
                  </View>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      {/* Barra horizontal de subcategorías: nunca se desmonta de golpe, solo
          colapsa su alto máximo a 0 y se desvanece — así no "brinca" ni
          desplaza el resto de la página de un tirón al aparecer/ocultarse. */}
      <View
        style={[styles.subcatBar, { maxHeight: barOpen ? BAR_MAX_HEIGHT : 0, opacity: barOpen ? 1 : 0 }]}
        pointerEvents={barOpen ? 'auto' : 'none'}
      >
        <View style={styles.subcatPills}>
          {displayCategory && subcats.map((label) => (
            <Pressable
              key={label}
              onPress={() => onSelectCategory(displayCategory)}
              onHoverIn={() => openPreview(displayCategory)}
              onHoverOut={scheduleClosePreview}
              onFocus={() => openPreview(displayCategory)}
              onBlur={scheduleClosePreview}
              style={({ hovered, pressed }: any) => [
                styles.subcatPill,
                IS_WEB && hovered && styles.subcatPillHovered,
                pressed && styles.subcatPillPressed,
              ]}
            >
              <Text style={styles.subcatPillText}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: spacing.xl, marginBottom: spacing.xl },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: CONTAINER_PADDING,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  heading: { fontSize: 20, fontFamily: fonts.displayBold, color: dark.textPrimary, letterSpacing: 0.2 },
  seeAll: { transitionProperty: 'opacity', transitionDuration: '120ms' } as any,
  seeAllHovered: { opacity: 0.75 },
  seeAllPressed: { opacity: 0.55 } as any,
  seeAllText: { fontSize: 13, fontWeight: '700', color: dark.accent },
  // flexWrap + ancho explícito por tarjeta (tileWidth, calculado arriba) en
  // vez de CSS Grid: con 5 columnas exactas no hay redondeo que sobre, y el
  // ancho es el mismo cálculo en web y nativo — una sola fuente de verdad.
  row: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: CONTAINER_PADDING, gap: GAP },
  tile: {
    transitionProperty: 'transform',
    transitionDuration: '160ms',
    transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
  } as any,
  tilePressed: { transform: [{ scale: 0.97 }] } as any,
  // Alto fijo (cardHeight, calculado arriba) en vez de flex:1 + stretch del
  // contenedor: así las 5 tarjetas miden exactamente lo mismo sin importar
  // cómo cada imagen o texto quisiera "pedir" más espacio.
  card: {
    backgroundColor: dark.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: dark.border,
    overflow: 'hidden',
    ...shadows.sm,
    transitionProperty: 'border-color, box-shadow',
    transitionDuration: '160ms',
  } as any,
  cardHovered: { borderColor: dark.accent, ...shadows.md },
  cardActive: { borderColor: dark.accent, borderWidth: 2 },
  // Alto en px (photoHeight, calculado arriba) en vez de aspectRatio: evita
  // cualquier diferencia de redondeo entre imágenes con distinta relación
  // de aspecto natural — las 5 miden exactamente lo mismo en pantalla.
  photo: { width: '100%' },
  body: { height: BODY_HEIGHT, justifyContent: 'center', paddingVertical: spacing.sm, paddingHorizontal: spacing.xs, alignItems: 'center' },
  label: { fontSize: 13.5, fontWeight: '700', color: dark.textPrimary, textAlign: 'center' },
  // dark.accent (no accentDark): accentDark es un naranja pensado para
  // texto sobre superficies claras — sobre la tarjeta de grafito oscura
  // de aquí no llega a 4.5:1, así que el estado activo usa el naranja
  // brillante, igual que el resto de los "activos" del tema oscuro.
  labelActive: { color: dark.accent },
  description: { fontSize: 11, color: dark.textSecondary, textAlign: 'center', marginTop: 1 },
  caption: { fontSize: 11, color: dark.textMuted, textAlign: 'center', marginTop: 3, fontWeight: '600' },
  // overflow:hidden + maxHeight/opacity animados (inline, arriba): la barra
  // existe siempre en el árbol, solo colapsa visualmente — evita el salto
  // brusco de un mount/unmount condicional.
  subcatBar: {
    overflow: 'hidden',
    paddingHorizontal: CONTAINER_PADDING,
    transitionProperty: 'max-height, opacity',
    transitionDuration: '200ms',
    transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
  } as any,
  subcatPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  // Fondo sólido de alto contraste (dark.surfaceAlt, un tono más claro que
  // el lienzo) — nunca una capa translúcida sobre el fondo oscuro, para que
  // el texto siempre se lea con contraste garantizado.
  subcatPill: {
    backgroundColor: dark.surfaceAlt,
    borderWidth: 1,
    borderColor: dark.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    transitionProperty: 'border-color, background-color',
    transitionDuration: '140ms',
  } as any,
  subcatPillHovered: { borderColor: dark.accent, backgroundColor: dark.surface },
  subcatPillPressed: { opacity: 0.7 } as any,
  subcatPillText: { fontSize: 12.5, fontWeight: '600', color: dark.textPrimary },
});
