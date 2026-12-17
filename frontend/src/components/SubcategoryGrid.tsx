import React, { useMemo } from 'react';
import { View, Text, Image, Pressable, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { colors, spacing, radii, shadows } from '../theme';
import { Category } from '../types/models';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;
const GAP = spacing.md;
const CONTAINER_PADDING = spacing.lg;

type Tile = { label: string; category: Category; image: any };

// Alto fijo del panel de texto (hasta 2 líneas, igual que en PillarsRow):
// evita que una etiqueta más larga estire esa tarjeta más que las demás.
const BODY_HEIGHT = 56;

// Fotos reales de catálogo (no genéricas de IA) para cada subcategoría —
// las mismas 4 categorías reales que ya tenían imagen. "Transporte" no
// tiene fotos de subcategoría propias todavía (es categoría nueva, sin
// publicaciones reales aún), así que no se inventa ninguna: si se
// selecciona ese pilar, el componente no renderiza nada (ver abajo).
const TILES: Tile[] = [
  { label: 'Camiones', category: 'maquinaria', image: require('../../assets/images/categories/maquinaria-camiones.jpg') },
  { label: 'Excavadoras y más', category: 'maquinaria', image: require('../../assets/images/categories/maquinaria-excavadoras.jpg') },
  { label: 'Plantas de concreto', category: 'maquinaria', image: require('../../assets/images/categories/maquinaria-plantas-concreto.jpg') },
  { label: 'Taladradoras y perforadoras', category: 'maquinaria', image: require('../../assets/images/categories/maquinaria-taladradoras-perforadoras.jpg') },
  { label: 'Andamios', category: 'maquinaria', image: require('../../assets/images/categories/maquinaria-andamios.jpg') },
  { label: 'Bulldozers', category: 'maquinaria', image: require('../../assets/images/categories/maquinaria-bulldozers.jpg') },
  { label: 'Compactadoras', category: 'maquinaria', image: require('../../assets/images/categories/maquinaria-compactadoras.jpg') },
  { label: 'Demolición', category: 'herramientas', image: require('../../assets/images/categories/herramientas-demolicion.jpg') },
  { label: 'Equipo de seguridad', category: 'herramientas', image: require('../../assets/images/categories/herramientas-equipo-seguridad.jpg') },
  { label: 'Herramienta eléctrica', category: 'herramientas', image: require('../../assets/images/categories/herramientas-herramienta-electrica.jpg') },
  { label: 'Medición y precisión', category: 'herramientas', image: require('../../assets/images/categories/herramientas-medicion-precision.jpg') },
  { label: 'Herramienta manual', category: 'herramientas', image: require('../../assets/images/categories/herramientas-herramienta-manual.jpg') },
  { label: 'Ingenieros', category: 'personal', image: require('../../assets/images/categories/personal-ingenieros.jpg') },
  { label: 'Arquitectos', category: 'personal', image: require('../../assets/images/categories/personal-arquitectos.jpg') },
  { label: 'Electricista', category: 'personal', image: require('../../assets/images/categories/personal-electricista.jpg') },
  { label: 'Maquinistas', category: 'personal', image: require('../../assets/images/categories/personal-maquinistas.jpg') },
  { label: 'Soldadores y cerrajeros', category: 'personal', image: require('../../assets/images/categories/personal-soldadores-cerrajeros.jpg') },
  { label: 'Albañiles', category: 'personal', image: require('../../assets/images/categories/personal-albaniles.jpg') },
  { label: 'Carpinteros', category: 'personal', image: require('../../assets/images/categories/personal-carpinteros.jpg') },
  { label: 'Plomeros', category: 'personal', image: require('../../assets/images/categories/personal-plomeros.jpg') },
  { label: 'Trabajos en alturas', category: 'personal', image: require('../../assets/images/categories/personal-trabajos-alturas.jpg') },
  { label: 'Ayudante general', category: 'personal', image: require('../../assets/images/categories/personal-ayudante-general.jpg') },
  { label: 'Paneles y tablarroca', category: 'materiales', image: require('../../assets/images/categories/materiales-paneles-tablarroca.jpg') },
  { label: 'Tubos y conexiones', category: 'materiales', image: require('../../assets/images/categories/materiales-tubos-conexiones.jpg') },
  { label: 'Pisos y terminados', category: 'materiales', image: require('../../assets/images/categories/materiales-pisos-terminados.jpg') },
  { label: 'Material eléctrico e hidráulico', category: 'materiales', image: require('../../assets/images/categories/materiales-electrico-hidraulico.jpg') },
  { label: 'Cemento, arena y grava', category: 'materiales', image: require('../../assets/images/categories/materiales-cemento-arena-grava.jpg') },
  { label: 'Ladrillo, bloque y madera', category: 'materiales', image: require('../../assets/images/categories/materiales-ladrillo-bloque-madera.jpg') },
  { label: 'Impermeabilizantes y pinturas', category: 'materiales', image: require('../../assets/images/categories/materiales-impermeabilizantes-pinturas.jpg') },
];

interface Props {
  category: Category | null;
  onSelectCategory: (category: Category) => void;
}

export default function SubcategoryGrid({ category, onSelectCategory }: Props) {
  const { width } = useWindowDimensions();
  const columns = width >= 1100 ? 6 : width >= 760 ? 4 : width >= 480 ? 3 : 2;

  const items = useMemo(
    () => (category ? TILES.filter((t) => t.category === category) : TILES),
    [category]
  );

  // "Transporte" (categoría nueva, sin fotos de subcategoría propias) o
  // cualquier selección sin tiles reales: no se renderiza una rejilla vacía
  // ni se inventa una imagen genérica.
  if (items.length === 0) return null;

  // Mismo cálculo determinista que PillarsRow: ancho y alto en px exactos,
  // igual en web y nativo, en vez de CSS Grid + aspectRatio + flex:1
  // "adivinando" el alto (eso fue lo que dejó una tarjeta más alta que las
  // demás en Pilares del sector).
  const tileWidth = (width - CONTAINER_PADDING * 2 - GAP * (columns - 1)) / columns;
  const photoHeight = tileWidth * (3 / 4);
  const cardHeight = photoHeight + BODY_HEIGHT;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        {category ? 'Subcategorías' : 'Explora por subcategoría'}
      </Text>
      <View style={styles.row}>
        {items.map((item) => (
          <Pressable
            key={item.label}
            onPress={() => onSelectCategory(item.category)}
            style={({ pressed }: any) => [{ width: tileWidth }, styles.tile, pressed && styles.tilePressed]}
          >
            {({ hovered }: any) => (
              <View style={[styles.card, { height: cardHeight }, IS_WEB && hovered && styles.cardHovered]}>
                <Image source={item.image} style={[styles.photo, { height: photoHeight }]} resizeMode="cover" />
                <View style={styles.body}>
                  <Text style={styles.label} numberOfLines={2}>{item.label}</Text>
                </View>
              </View>
            )}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: spacing.sm, marginBottom: spacing.xxl },
  heading: { fontSize: 15, fontWeight: '700', color: dark.textPrimary, textTransform: 'uppercase', letterSpacing: 0.4, paddingHorizontal: CONTAINER_PADDING, marginBottom: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: CONTAINER_PADDING, gap: GAP },
  tile: {
    transitionProperty: 'transform',
    transitionDuration: '160ms',
    transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
  } as any,
  tilePressed: { transform: [{ scale: 0.97 }] } as any,
  // Misma tarjeta, mismo radio y mismo alto total (fijo en px) en todas las
  // subcategorías, igual que en PillarsRow — nada de alturas desiguales.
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
  photo: { width: '100%' },
  body: { height: BODY_HEIGHT, justifyContent: 'center', paddingVertical: spacing.sm, paddingHorizontal: spacing.xs, alignItems: 'center' },
  label: { fontSize: 12.5, fontWeight: '600', color: dark.textPrimary, textAlign: 'center', lineHeight: 16 },
});
