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

type Subcat = { label: string; image: any };

// Mismas subcategorías reales que antes vivían en SubcategoryGrid (ahora
// retirado), cada una con su foto real de catálogo — el backend no tiene un
// campo "subcategoría", así que un clic en cualquiera de estos círculos
// filtra por la categoría real del pilar (igual que tocar el pilar), nunca
// una categoría inventada. "Camiones" se quitó de Maquinaria: esa foto
// (maquinaria-camiones.jpg) es en realidad de transporte de carga, no de
// maquinaria pesada propia.
const SUBCATEGORIES: Partial<Record<Category, Subcat[]>> = {
  maquinaria: [
    { label: 'Excavadoras y más', image: require('../../assets/images/categories/maquinaria-excavadoras.jpg') },
    { label: 'Plantas de concreto', image: require('../../assets/images/categories/maquinaria-plantas-concreto.jpg') },
    { label: 'Taladradoras y perforadoras', image: require('../../assets/images/categories/maquinaria-taladradoras-perforadoras.jpg') },
    { label: 'Andamios', image: require('../../assets/images/categories/maquinaria-andamios.jpg') },
    { label: 'Bulldozers', image: require('../../assets/images/categories/maquinaria-bulldozers.jpg') },
    { label: 'Compactadoras', image: require('../../assets/images/categories/maquinaria-compactadoras.jpg') },
  ],
  herramientas: [
    { label: 'Demolición', image: require('../../assets/images/categories/herramientas-demolicion.jpg') },
    { label: 'Equipo de seguridad', image: require('../../assets/images/categories/herramientas-equipo-seguridad.jpg') },
    { label: 'Herramienta eléctrica', image: require('../../assets/images/categories/herramientas-herramienta-electrica.jpg') },
    { label: 'Medición y precisión', image: require('../../assets/images/categories/herramientas-medicion-precision.jpg') },
    { label: 'Herramienta manual', image: require('../../assets/images/categories/herramientas-herramienta-manual.jpg') },
  ],
  personal: [
    { label: 'Ingenieros', image: require('../../assets/images/categories/personal-ingenieros.jpg') },
    { label: 'Arquitectos', image: require('../../assets/images/categories/personal-arquitectos.jpg') },
    { label: 'Electricista', image: require('../../assets/images/categories/personal-electricista.jpg') },
    { label: 'Maquinistas', image: require('../../assets/images/categories/personal-maquinistas.jpg') },
    { label: 'Soldadores y cerrajeros', image: require('../../assets/images/categories/personal-soldadores-cerrajeros.jpg') },
    { label: 'Albañiles', image: require('../../assets/images/categories/personal-albaniles.jpg') },
    { label: 'Carpinteros', image: require('../../assets/images/categories/personal-carpinteros.jpg') },
    { label: 'Plomeros', image: require('../../assets/images/categories/personal-plomeros.jpg') },
    { label: 'Trabajos en alturas', image: require('../../assets/images/categories/personal-trabajos-alturas.jpg') },
    { label: 'Ayudante general', image: require('../../assets/images/categories/personal-ayudante-general.jpg') },
  ],
  // "Transporte" es una categoría nueva sin fotos propias por subcategoría
  // todavía: en vez de dejarlo sin subcategorías o inventar fotos que no
  // existen, las 6 reutilizan la única foto real de transporte del
  // proyecto (el camión que antes vivía, mal clasificado, bajo
  // "Maquinaria > Camiones") — un asset real y consistente, no uno
  // generado ni uno que prometa un vehículo distinto por cada etiqueta.
  transporte: [
    { label: 'Camiones de volteo', image: require('../../assets/images/categories/maquinaria-camiones.jpg') },
    { label: 'Plataformas y góndolas', image: require('../../assets/images/categories/maquinaria-camiones.jpg') },
    { label: 'Grúas y maniobras', image: require('../../assets/images/categories/maquinaria-camiones.jpg') },
    { label: 'Carga y materiales', image: require('../../assets/images/categories/maquinaria-camiones.jpg') },
    { label: 'Pipas y agua', image: require('../../assets/images/categories/maquinaria-camiones.jpg') },
    { label: 'Fletes locales', image: require('../../assets/images/categories/maquinaria-camiones.jpg') },
  ],
  materiales: [
    { label: 'Paneles y tablarroca', image: require('../../assets/images/categories/materiales-paneles-tablarroca.jpg') },
    { label: 'Tubos y conexiones', image: require('../../assets/images/categories/materiales-tubos-conexiones.jpg') },
    { label: 'Pisos y terminados', image: require('../../assets/images/categories/materiales-pisos-terminados.jpg') },
    { label: 'Material eléctrico e hidráulico', image: require('../../assets/images/categories/materiales-electrico-hidraulico.jpg') },
    { label: 'Cemento, arena y grava', image: require('../../assets/images/categories/materiales-cemento-arena-grava.jpg') },
    { label: 'Ladrillo, bloque y madera', image: require('../../assets/images/categories/materiales-ladrillo-bloque-madera.jpg') },
    { label: 'Impermeabilizantes y pinturas', image: require('../../assets/images/categories/materiales-impermeabilizantes-pinturas.jpg') },
  ],
};

// Círculo con imagen adentro (estilo "historias"), nombre debajo.
const CIRCLE_SIZE = 64;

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
// Generoso a propósito: con círculo + nombre de 2 líneas cada ítem mide
// ~110px de alto, y en móvil angosto personal (10 subcategorías) puede
// envolver a 3-4 filas — este tope nunca debe recortar esas filas.
const BAR_MAX_HEIGHT = 480;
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
        <View style={styles.subcatList}>
          {displayCategory && subcats.map((subcat) => (
            <Pressable
              key={subcat.label}
              onPress={() => onSelectCategory(displayCategory)}
              onHoverIn={() => openPreview(displayCategory)}
              onHoverOut={scheduleClosePreview}
              onFocus={() => openPreview(displayCategory)}
              onBlur={scheduleClosePreview}
              style={({ pressed }: any) => [styles.subcatItem, pressed && styles.subcatItemPressed]}
            >
              {({ hovered }: any) => (
                <>
                  <View style={[styles.subcatCircle, IS_WEB && hovered && styles.subcatCircleHovered]}>
                    <Image source={subcat.image} style={styles.subcatImage} resizeMode="cover" />
                  </View>
                  <Text style={styles.subcatLabel} numberOfLines={2}>{subcat.label}</Text>
                </>
              )}
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // paddingTop holgado (xxl, no xl) para que el encabezado nunca quede
  // pegado ni encimado al borde inferior del Hero — misma lección: el Hero
  // ya no puede desbordarse sobre esto, pero el margen propio aquí lo deja
  // también a prueba de cambios futuros en el alto del Hero.
  container: { paddingTop: spacing.xxl, marginBottom: spacing.xl },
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
  subcatList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  // Círculo + nombre debajo (estilo "historias"): cada ítem reserva un
  // ancho fijo un poco mayor que el círculo para que la etiqueta de dos
  // líneas no se corte ni empuje a sus vecinos.
  subcatItem: {
    width: CIRCLE_SIZE + 24,
    alignItems: 'center',
    transitionProperty: 'transform',
    transitionDuration: '140ms',
  } as any,
  subcatItemPressed: { transform: [{ scale: 0.95 }] } as any,
  // Fondo sólido de alto contraste (dark.surfaceAlt, un tono más claro que
  // el lienzo) detrás de la imagen — nunca una capa translúcida, para que
  // el marco se lea limpio incluso mientras la foto carga.
  subcatCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    overflow: 'hidden',
    backgroundColor: dark.surfaceAlt,
    borderWidth: 1.5,
    borderColor: dark.border,
    transitionProperty: 'border-color',
    transitionDuration: '140ms',
  } as any,
  subcatCircleHovered: { borderColor: dark.accent },
  subcatImage: { width: CIRCLE_SIZE, height: CIRCLE_SIZE },
  subcatLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: dark.textPrimary,
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: 13,
  },
});
