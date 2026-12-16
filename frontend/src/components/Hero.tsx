import React from 'react';
import { View, Text, StyleSheet, ImageBackground, Pressable, Platform, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, fonts } from '../theme';
import Logo from './ui/Logo';

const IS_WEB = Platform.OS === 'web';

// Dos recortes de la misma foto ("art direction", no solo redimensionado):
// el panorámico conserva ambas grúas para pantallas anchas; el vertical
// recorta sobre el trabajador/grúa/sol para que en móvil no se pierdan los
// elementos de la composición al recortar los lados con resizeMode="cover".
const WIDE_SOURCE = require('../../assets/images/hero-construction.jpg');
const TALL_SOURCE = require('../../assets/images/hero-construction-tall.jpg');
const WIDE_RATIO = 1366 / 634;
const TALL_RATIO = 850 / 634;

interface Props {
  onExplore?: () => void;
}

export default function Hero({ onExplore }: Props) {
  const { width } = useWindowDimensions();
  const isDesktop = IS_WEB && width >= 900;
  const source = isDesktop ? WIDE_SOURCE : TALL_SOURCE;
  const aspectRatio = isDesktop ? WIDE_RATIO : TALL_RATIO;

  return (
    <View style={IS_WEB ? fullBleedWeb : undefined}>
      <ImageBackground
        source={source}
        style={[styles.hero, { aspectRatio }, isDesktop && styles.heroDesktopCap] as any}
        imageStyle={styles.heroImage}
      >
        <LinearGradient
          colors={['rgba(18,13,10,0)', 'rgba(18,13,10,0.15)', 'rgba(14,10,8,0.82)']}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.brandRow}>
          <Logo variant="mark" size={22} />
          <Text style={styles.brandWordmark}>Pal Jale</Text>
        </View>
        <View style={[styles.heroContent, isDesktop && styles.heroContentDesktop]}>
          <Text style={[styles.heroTitle, isDesktop && styles.heroTitleDesktop]}>
            Construyendo{'\n'}el futuro
          </Text>
          <Text style={styles.heroSubtitle}>
            Renta y compra maquinaria, herramientas y materiales con proveedores verificados.
          </Text>
          {onExplore && (
            <Pressable
              style={({ hovered }: any) => [styles.cta, IS_WEB && hovered && styles.ctaHovered]}
              onPress={onExplore}
            >
              <Text style={styles.ctaText}>EXPLORAR CATÁLOGO</Text>
            </Pressable>
          )}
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
  hero: { width: '100%', justifyContent: 'flex-end' },
  heroDesktopCap: { maxHeight: 640 },
  heroImage: { resizeMode: 'cover' },
  brandRow: {
    position: 'absolute',
    top: spacing.xl,
    left: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandWordmark: {
    color: colors.white,
    fontFamily: fonts.displaySemiBold,
    fontSize: 14,
    letterSpacing: 2,
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroContent: { padding: spacing.xl, paddingBottom: spacing.xxl, maxWidth: 640 },
  heroContentDesktop: { paddingHorizontal: spacing.xxxl, paddingBottom: spacing.xxxl, maxWidth: 760 },
  heroTitle: {
    color: colors.white,
    fontFamily: fonts.displayBold,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -0.5,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  heroTitleDesktop: { fontSize: 56, lineHeight: 60 },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.md,
    maxWidth: 420,
  },
  // Botón "outline" en vez de la píldora sólida — más editorial, menos app.
  cta: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    marginTop: spacing.xl,
  },
  ctaHovered: { backgroundColor: 'rgba(255,255,255,0.12)', borderColor: colors.white },
  ctaText: { color: colors.white, fontWeight: '700', fontSize: 12, letterSpacing: 1.5 },
});
