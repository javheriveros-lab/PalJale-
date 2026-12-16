import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { colors, spacing, radii, shadows, fonts } from '../theme';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;

interface Props {
  title: string;
  subtitle: string;
  ctaLabel: string;
  onPress: () => void;
}

// Banner ancho tipo "Mercado Play"/promos de ML, pero con un mensaje real
// del producto (sin porcentajes ni promociones inventadas): invita a
// publicar equipo/servicio, algo que la plataforma sí ofrece hoy.
export default function PromoBanner({ title, subtitle, ctaLabel, onPress }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <Pressable
        onPress={onPress}
        style={({ hovered, pressed }: any) => [
          styles.cta,
          IS_WEB && hovered && styles.ctaHovered,
          pressed && styles.ctaPressed,
        ]}
      >
        <Text style={styles.ctaText}>{ctaLabel}</Text>
        <ArrowRight size={16} color={dark.surface} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xxl,
    backgroundColor: dark.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: dark.accentDark,
    padding: spacing.xxl,
    flexDirection: IS_WEB ? 'row' : 'column',
    alignItems: IS_WEB ? 'center' : 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.lg,
    ...shadows.md,
  },
  content: { flex: 1 },
  title: { fontSize: 20, fontFamily: fonts.displayBold, color: dark.textPrimary, textTransform: 'uppercase', letterSpacing: 0.3 },
  subtitle: { fontSize: 14, color: dark.textSecondary, marginTop: spacing.xs, maxWidth: 480, lineHeight: 20 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: dark.accent,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    transitionProperty: 'background-color, transform',
    transitionDuration: '160ms',
    transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
  } as any,
  // No oscurece a accentDark: el texto/ícono del CTA son dark.surface fijo
  // y pierden contraste contra ese naranja más oscuro (ver PillarsRow).
  ctaHovered: { transform: [{ translateY: -1 }] },
  ctaPressed: { transform: [{ scale: 0.97 }] } as any,
  ctaText: { fontSize: 14, fontWeight: '700', color: dark.surface },
});
