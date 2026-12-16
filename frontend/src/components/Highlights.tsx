import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { ArrowLeftRight, ShieldCheck, HardHat } from 'lucide-react-native';
import { colors, spacing, radii, shadows } from '../theme';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;

// Tira de "destacados" sobre tarjetas blancas (no texto suelto): cada
// claim es real y verificable en el producto — "renta y venta" son los
// dos tipos de transacción que ya existen en el backend, "proveedores
// verificados" es el mismo campo de verificación que usa el Hero, y
// "oportunidades en obra" es el encabezado de categoría, no una cifra
// inventada.
const ITEMS = [
  { icon: ArrowLeftRight, title: 'Renta y venta inmediata', caption: 'Elige la modalidad que te conviene en cada producto' },
  { icon: ShieldCheck, title: 'Proveedores verificados', caption: 'Cuentas revisadas antes de publicar en la plataforma' },
  { icon: HardHat, title: 'Oportunidades en obra', caption: 'Maquinaria, herramienta, materiales y personal en un solo lugar' },
];

export default function Highlights() {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Destacados</Text>
      <View style={styles.row}>
        {ITEMS.map(({ icon: Icon, title, caption }) => (
          <View key={title} style={styles.card}>
            <View style={styles.iconBadge}>
              <Icon size={20} color={dark.gold} />
            </View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.caption}>{caption}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: spacing.xl, marginBottom: spacing.xxl },
  heading: { fontSize: 15, fontWeight: '700', color: dark.textOnLight, textTransform: 'uppercase', letterSpacing: 0.4, paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  row: { flexDirection: IS_WEB ? 'row' : 'column', flexWrap: 'wrap', gap: spacing.md, paddingHorizontal: spacing.lg },
  card: {
    flexGrow: 1,
    flexBasis: IS_WEB ? 220 : undefined,
    backgroundColor: dark.cardBg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: dark.cardBorder,
    padding: spacing.lg,
    ...shadows.sm,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: dark.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { fontSize: 14, fontWeight: '700', color: dark.textOnLight },
  caption: { fontSize: 12.5, color: dark.textOnLightMuted, marginTop: spacing.xs, lineHeight: 18 },
});
