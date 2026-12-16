import React from 'react';
import { View, Text, StyleSheet, ImageBackground, Pressable, Platform, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ShieldCheck, Clock, Truck } from 'lucide-react-native';
import { colors, spacing, fonts } from '../theme';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;

// Dos recortes de la misma foto ("art direction", no solo redimensionado):
// el panorámico deja ver la grúa y el atardecer a la derecha mientras el
// degradado oscurece la izquierda para el texto (escritorio); el vertical
// recorta sobre el trabajador/grúa/sol para que en móvil no se pierda la
// composición al recortar los lados con resizeMode="cover".
const WIDE_SOURCE = require('../../assets/images/hero-construction.jpg');
const TALL_SOURCE = require('../../assets/images/hero-construction-tall.jpg');
const WIDE_RATIO = 1366 / 634;
const TALL_RATIO = 850 / 634;

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: 'Proveedores verificados' },
  { icon: Clock, label: 'Soporte 24/7' },
  { icon: Truck, label: 'Logística asegurada' },
];

interface Props {
  onExplore?: () => void;
  onSecondary?: () => void;
}

export default function Hero({ onExplore, onSecondary }: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = IS_WEB && width >= 900;

  return (
    <View style={IS_WEB ? fullBleedWeb : undefined}>
      <ImageBackground
        source={isDesktop ? WIDE_SOURCE : TALL_SOURCE}
        style={[styles.hero, { aspectRatio: isDesktop ? WIDE_RATIO : TALL_RATIO }, isDesktop && styles.heroDesktopCap] as any}
        imageStyle={styles.heroImage}
      >
        <LinearGradient
          colors={isDesktop
            ? [dark.bg, 'rgba(21,17,13,0.94)', 'rgba(21,17,13,0.55)', 'rgba(21,17,13,0)']
            : ['rgba(21,17,13,0)', 'rgba(21,17,13,0.25)', 'rgba(21,17,13,0.95)']}
          locations={isDesktop ? [0, 0.38, 0.62, 1] : [0, 0.45, 1]}
          start={isDesktop ? { x: 0, y: 0 } : { x: 0, y: 0 }}
          end={isDesktop ? { x: 1, y: 0 } : { x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.heroContent, isDesktop && styles.heroContentDesktop]}>
          <Text style={styles.eyebrow}>PLATAFORMA INDUSTRIAL B2B</Text>
          <Text style={[styles.heroTitle, isDesktop && styles.heroTitleDesktop]}>
            Construyendo con{'\n'}precisión y respaldo
          </Text>
          <Text style={styles.heroSubtitle}>
            Renta y compra maquinaria, herramientas y materiales con proveedores verificados.
          </Text>
          <View style={styles.ctaRow}>
            {onExplore && (
              <Pressable
                style={({ hovered }: any) => [styles.ctaPrimary, IS_WEB && hovered && styles.ctaPrimaryHovered]}
                onPress={onExplore}
              >
                <Text style={styles.ctaPrimaryText}>Explorar catálogo</Text>
              </Pressable>
            )}
            {onSecondary && (
              <Pressable
                style={({ hovered }: any) => [styles.ctaSecondary, IS_WEB && hovered && styles.ctaSecondaryHovered]}
                onPress={onSecondary}
              >
                <Text style={styles.ctaSecondaryText}>Ver en el mapa</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.trustRow}>
            {TRUST_ITEMS.map(({ icon: Icon, label }) => (
              <View key={label} style={styles.trustItem}>
                <Icon size={14} color={dark.gold} />
                <Text style={styles.trustText}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

// Saca el hero del contenedor centrado a 1120px de WebAppShell para que la
// foto ocupe todo el ancho del navegador (full-bleed), no una caja. Son
// propiedades CSS puras (vw/calc) que el tipado de ViewStyle no conoce.
const fullBleedWeb = {
  width: '100vw',
  marginLeft: 'calc(50% - 50vw)',
  marginRight: 'calc(50% - 50vw)',
} as any;

const styles = StyleSheet.create({
  hero: { width: '100%', justifyContent: 'center', backgroundColor: dark.bg },
  heroDesktopCap: { maxHeight: 600 },
  heroImage: { resizeMode: 'cover' },
  heroContent: { padding: spacing.xl, maxWidth: 640 },
  heroContentDesktop: { paddingHorizontal: spacing.xxxl, maxWidth: 560 },
  eyebrow: {
    color: dark.gold,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  heroTitle: {
    color: dark.textPrimary,
    fontFamily: fonts.displayBold,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  heroTitleDesktop: { fontSize: 44, lineHeight: 48 },
  heroSubtitle: {
    color: dark.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.md,
    maxWidth: 420,
  },
  ctaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.xl },
  ctaPrimary: {
    backgroundColor: dark.gold,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 6,
  },
  ctaPrimaryHovered: { backgroundColor: dark.goldDark },
  ctaPrimaryText: { color: dark.bg, fontWeight: '700', fontSize: 14 },
  ctaSecondary: {
    borderWidth: 1,
    borderColor: 'rgba(245,241,234,0.4)',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 6,
  },
  ctaSecondaryHovered: { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: dark.textPrimary },
  ctaSecondaryText: { color: dark.textPrimary, fontWeight: '600', fontSize: 14 },
  trustRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, marginTop: spacing.xxl },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  trustText: { color: dark.textSecondary, fontSize: 12.5, fontWeight: '500' },
});
