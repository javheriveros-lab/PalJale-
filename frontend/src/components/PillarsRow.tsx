import React from 'react';
import { View, Text, Image, Pressable, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { colors, spacing, radii, shadows, fonts } from '../theme';
import { Category } from '../types/models';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;

export type CategoryCounts = Record<string, { count: number; min_price_mxn: number | null }>;

// Los 5 pilares reales del catálogo. "Transporte" es una categoría real del
// backend (Category la admite y /api/products la filtra igual que las
// demás) — no una casilla decorativa sin función detrás.
const PILLARS: { category: Category; label: string; tag?: string; unitWord: string; image: any }[] = [
  { category: 'maquinaria', label: 'Maquinaria', tag: 'Pesada y compacta', unitWord: 'equipos', image: require('../../assets/images/categories/maquinaria-excavadoras.jpg') },
  { category: 'herramientas', label: 'Herramientas', unitWord: 'equipos', image: require('../../assets/images/categories/herramientas-herramienta-electrica.jpg') },
  { category: 'personal', label: 'Personal', unitWord: 'profesionales', image: require('../../assets/images/categories/personal-ingenieros.jpg') },
  { category: 'transporte', label: 'Transporte', unitWord: 'unidades', image: require('../../assets/images/categories/maquinaria-camiones.jpg') },
  { category: 'materiales', label: 'Materiales', unitWord: 'productos', image: require('../../assets/images/categories/materiales-cemento-arena-grava.jpg') },
];

interface Props {
  selected: Category | null;
  onSelectCategory: (category: Category) => void;
  onSeeAll?: () => void;
  counts: CategoryCounts | null;
  total: number | null;
}

export default function PillarsRow({ selected, onSelectCategory, onSeeAll, counts, total }: Props) {
  const { width } = useWindowDimensions();
  const columns = IS_WEB && width >= 980 ? 5 : IS_WEB && width >= 480 ? 3 : 2;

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
                styles.tile,
                { flexBasis: `${100 / columns}%` },
                pressed && styles.tilePressed,
              ]}
            >
              {({ hovered }: any) => (
                <View style={[
                  styles.card,
                  active && styles.cardActive,
                  IS_WEB && hovered && !active && styles.cardHovered,
                ]}>
                  <View style={styles.photoWrap}>
                    <Image source={pillar.image} style={styles.photo} resizeMode="cover" />
                    {pillar.tag && (
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>{pillar.tag.toUpperCase()}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.body}>
                    <Text style={[styles.label, active && styles.labelActive]}>{pillar.label}</Text>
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
  container: { paddingTop: spacing.xl, marginBottom: spacing.xxl },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  heading: { fontSize: 20, fontFamily: fonts.displayBold, color: dark.textPrimary, letterSpacing: 0.2 },
  seeAll: { transitionProperty: 'opacity', transitionDuration: '120ms' } as any,
  seeAllHovered: { opacity: 0.75 },
  seeAllPressed: { opacity: 0.55 } as any,
  seeAllText: { fontSize: 13, fontWeight: '700', color: dark.accent },
  row: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.lg, gap: spacing.md },
  tile: {
    transitionProperty: 'transform',
    transitionDuration: '160ms',
    transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
  } as any,
  tilePressed: { transform: [{ scale: 0.97 }] } as any,
  // Misma tarjeta de grafito + mismo radio + misma proporción de foto en
  // los 5 pilares: nada de columnas o alturas distintas entre uno y otro.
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
  photoWrap: { position: 'relative' },
  photo: { width: '100%', aspectRatio: 4 / 3 },
  tag: { position: 'absolute', top: spacing.sm, left: spacing.sm, backgroundColor: dark.accent, borderRadius: radii.sm, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  tagText: { fontSize: 9.5, fontWeight: '800', color: dark.surface, letterSpacing: 0.3 },
  body: { paddingVertical: spacing.sm, paddingHorizontal: spacing.xs, alignItems: 'center' },
  label: { fontSize: 13.5, fontWeight: '700', color: dark.textPrimary, textAlign: 'center' },
  // dark.accent (no accentDark): accentDark es un naranja pensado para
  // texto sobre superficies claras — sobre la tarjeta de grafito oscura
  // de aquí no llega a 4.5:1, así que el estado activo usa el naranja
  // brillante, igual que el resto de los "activos" del tema oscuro.
  labelActive: { color: dark.accent },
  caption: { fontSize: 11, color: dark.textSecondary, textAlign: 'center', marginTop: 2 },
});
