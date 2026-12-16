import React from 'react';
import { View, Text, Image, Pressable, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { colors, spacing, radii, shadows } from '../theme';
import { Category } from '../types/models';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;

// Los 4 pilares reales del catálogo (el backend no tiene un quinto pilar de
// "Transporte": Category solo admite estos 4, así que no se inventa uno).
// Una sola fila, mismo tamaño de tarjeta y misma proporción de foto en los
// 4 — a diferencia de CategoryTaxonomy (que sí varía columnas/renglones
// por sección), esta fila es el selector principal y por eso tiene que
// verse perfectamente uniforme, sin tarjetas desiguales.
const PILLARS: { category: Category; label: string; image: any }[] = [
  { category: 'maquinaria', label: 'Maquinaria', image: require('../../assets/images/categories/maquinaria-excavadoras.jpg') },
  { category: 'herramientas', label: 'Herramienta', image: require('../../assets/images/categories/herramientas-herramienta-electrica.jpg') },
  { category: 'materiales', label: 'Materiales', image: require('../../assets/images/categories/materiales-cemento-arena-grava.jpg') },
  { category: 'personal', label: 'Personal', image: require('../../assets/images/categories/personal-ingenieros.jpg') },
];

interface Props {
  selected: Category | null;
  onSelectCategory: (category: Category) => void;
}

export default function PillarsRow({ selected, onSelectCategory }: Props) {
  const { width } = useWindowDimensions();
  const columns = IS_WEB && width >= 480 ? 4 : 2;

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Elige por categoría</Text>
      <View style={styles.row}>
        {PILLARS.map((pillar) => {
          const active = selected === pillar.category;
          return (
            <Pressable
              key={pillar.category}
              onPress={() => onSelectCategory(pillar.category)}
              style={({ hovered, pressed }: any) => [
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
                  <Image source={pillar.image} style={styles.photo} resizeMode="cover" />
                  <Text style={[styles.label, active && styles.labelActive]}>{pillar.label}</Text>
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
  heading: { fontSize: 15, fontWeight: '700', color: dark.textPrimary, textTransform: 'uppercase', letterSpacing: 0.4, paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.lg, gap: spacing.md },
  tile: {
    transitionProperty: 'transform',
    transitionDuration: '160ms',
    transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
  } as any,
  tilePressed: { transform: [{ scale: 0.97 }] } as any,
  // Misma tarjeta de grafito + mismo radio + misma proporción de foto en
  // los 4 pilares: nada de columnas o alturas distintas entre uno y otro.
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
  photo: { width: '100%', aspectRatio: 4 / 3 },
  label: { fontSize: 13, fontWeight: '700', color: dark.textPrimary, textAlign: 'center', paddingVertical: spacing.sm },
  // dark.accent (no accentDark): accentDark es un naranja pensado para
  // texto sobre superficies claras — sobre la tarjeta de grafito oscura
  // de aquí no llega a 4.5:1, así que el estado activo usa el naranja
  // brillante, igual que el resto de los "activos" del tema oscuro.
  labelActive: { color: dark.accent },
});
