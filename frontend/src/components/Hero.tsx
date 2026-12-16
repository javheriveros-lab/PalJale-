import React from 'react';
import { View, Text, StyleSheet, ImageBackground, Pressable, Platform, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radii, shadows, fonts } from '../theme';
import Logo from './ui/Logo';

const IS_WEB = Platform.OS === 'web';

interface Props {
  onExplore?: () => void;
}

// Cabecera editorial con la foto de obra al atardecer: un degradado cálido
// (no un negro plano) oscurece la base para que el texto blanco y el badge
// de marca tengan contraste garantizado sin tapar la foto en la parte alta.
export default function Hero({ onExplore }: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = IS_WEB && width >= 900;

  return (
    <ImageBackground
      source={require('../../assets/images/hero-construction.jpg')}
      style={[styles.hero, { minHeight: isDesktop ? 440 : IS_WEB ? 320 : 240 }]}
      imageStyle={styles.heroImage}
    >
      <LinearGradient
        colors={['rgba(28,20,14,0.25)', 'rgba(26,18,12,0.55)', 'rgba(18,13,10,0.9)']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.heroContent, isDesktop && styles.heroContentDesktop]}>
        <View style={styles.brandRow}>
          <View style={styles.brandBadge}>
            <Logo variant="mark" size={26} />
          </View>
          <Text style={styles.brandWordmark}>PAL JALE</Text>
        </View>
        <Text style={[styles.heroTitle, isDesktop && styles.heroTitleDesktop]}>
          Construyendo{'\n'}el futuro
        </Text>
        <Text style={styles.heroSubtitle}>
          Renta y compra maquinaria, herramientas y materiales con proveedores verificados cerca de ti.
        </Text>
        {onExplore && (
          <Pressable
            style={({ hovered }: any) => [styles.cta, IS_WEB && hovered && styles.ctaHovered]}
            onPress={onExplore}
          >
            <Text style={styles.ctaText}>Explorar catálogo</Text>
          </Pressable>
        )}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', justifyContent: 'flex-end' },
  heroImage: { resizeMode: 'cover' },
  heroContent: { padding: spacing.xl, paddingBottom: spacing.xxl, maxWidth: 640 },
  heroContentDesktop: { padding: spacing.xxxl, paddingBottom: spacing.xxxl },
  brandRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xl },
  brandBadge: {
    width: 42,
    height: 42,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  brandWordmark: {
    marginLeft: spacing.md,
    color: colors.white,
    fontFamily: fonts.displayBold,
    fontSize: 17,
    letterSpacing: 1.5,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroTitle: {
    color: colors.white,
    fontFamily: fonts.displayBold,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  heroTitleDesktop: { fontSize: 50, lineHeight: 54 },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.lg,
    maxWidth: 440,
  },
  cta: {
    backgroundColor: colors.primary,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
    borderRadius: radii.full,
    marginTop: spacing.xl,
    ...shadows.md,
  },
  ctaHovered: { backgroundColor: colors.primaryDark },
  ctaText: { color: colors.white, fontWeight: '700', fontSize: 15, letterSpacing: 0.3 },
});
