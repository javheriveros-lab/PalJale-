import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { ShieldCheck, Clock, Truck } from 'lucide-react-native';
import { colors, spacing, radii, shadows } from '../theme';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;

// Mismos 3 beneficios reales del Hero (no se inventan claims nuevos),
// ahora como su propia franja de tarjetas oscuras flotando sobre la
// arcilla — el oro de los íconos se queda con el contraste alto que ya
// tenía sobre superficie oscura.
const ITEMS = [
  { icon: ShieldCheck, label: 'Proveedores verificados' },
  { icon: Clock, label: 'Soporte 24/7' },
  { icon: Truck, label: 'Logística asegurada' },
];

export default function BenefitsStrip() {
  return (
    <View style={styles.row}>
      {ITEMS.map(({ icon: Icon, label }) => (
        <View key={label} style={styles.item}>
          <Icon size={18} color={dark.gold} />
          <Text style={styles.label}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: IS_WEB ? 'row' : 'column',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xxl,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexGrow: 1,
    backgroundColor: dark.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: dark.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...shadows.sm,
  },
  label: { fontSize: 13, fontWeight: '600', color: dark.textPrimary },
});
