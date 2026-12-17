import React from 'react';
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

// Alto fijo del cuerpo (etiqueta + descripción + conteo) en px: con esto el
// alto total de la tarjeta queda 100% determinista (photoHeight + BODY_HEIGHT),
// igual para las 5, sin depender de que el grid/flex "adivine" la altura.
const BODY_HEIGHT = 74;

// Foto alargada (más alta que ancha) para que los 5 pilares se lean como
// columnas, no como tarjetas de producto estándar.
const PHOTO_RATIO = 1.35;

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
              onPress={() => onSelectCategory(pillar.category)}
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
});
