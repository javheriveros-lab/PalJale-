import React from 'react';
import { View, Text, StyleSheet, ImageBackground, Pressable, Platform, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ShieldCheck, Clock, Truck } from 'lucide-react-native';
import { colors, spacing, fonts } from '../theme';
import { ensureWebKeyframes } from '../lib/webKeyframes';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;

ensureWebKeyframes();

// Dos recortes de la misma foto ("art direction", no solo redimensionado):
// el panorámico deja ver la grúa y el atardecer a la derecha mientras el
// degradado oscurece la izquierda para el texto (escritorio); el vertical
// recorta sobre el trabajador/grúa/sol para que en móvil no se pierda la
// composición al recortar los lados con resizeMode="cover".
const WIDE_SOURCE = require('../../assets/images/hero-construction.jpg');
const TALL_SOURCE = require('../../assets/images/hero-construction-tall.jpg');
// Alto MÍNIMO (no fijo, no aspectRatio) y overflow:hidden en la caja: antes
// aspectRatio + maxHeight competían entre sí y podían dejar la caja más
// baja que su propio contenido (título + subtítulo + botones + puntos de
// confianza), así que ese contenido se desbordaba por debajo de la foto y
// terminaba encimado sobre "Pilares del sector". Con minHeight, la caja
// nunca es más baja que su contenido real (nunca se corta un botón), pero
// tampoco es más alta de lo necesario cuando el contenido cabe holgado —
// eso es lo que de verdad la hace "delgada" sin arriesgar un corte.
const HERO_MIN_HEIGHT_DESKTOP = 420;
const HERO_MIN_HEIGHT_MOBILE = 300;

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
        style={[styles.hero, { minHeight: isDesktop ? HERO_MIN_HEIGHT_DESKTOP : HERO_MIN_HEIGHT_MOBILE }] as any}
        imageStyle={styles.heroImage}
      >
        <LinearGradient
          colors={isDesktop
            ? [dark.surface, 'rgba(21,17,13,0.94)', 'rgba(21,17,13,0.55)', 'rgba(21,17,13,0)']
            : ['rgba(21,17,13,0)', 'rgba(21,17,13,0.25)', 'rgba(21,17,13,0.95)']}
          locations={isDesktop ? [0, 0.38, 0.62, 1] : [0, 0.45, 1]}
          start={isDesktop ? { x: 0, y: 0 } : { x: 0, y: 0 }}
          end={isDesktop ? { x: 1, y: 0 } : { x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {/* Degradado vertical adicional: el degradado horizontal de arriba solo
            oscurece el lado izquierdo (donde va el texto) en escritorio, así
            que el borde inferior derecho de la foto quedaba sin oscurecer y
            chocaba de golpe contra el fondo oscuro de Pilares del sector —
            esta capa funde la base de la foto a dark.bg sin importar el lado. */}
        <LinearGradient
          colors={['transparent', 'transparent', dark.bg]}
          locations={[0, 0.8, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        {IS_WEB && <View style={driftLayerWeb} pointerEvents="none" />}
        <View style={[styles.heroContent, isDesktop && styles.heroContentDesktop]}>
          <Text style={[styles.heroTitle, isDesktop && styles.heroTitleDesktop]}>
            Construyendo{'\n'}el futuro
          </Text>
          <Text style={styles.heroSubtitle}>
            La plataforma para renta, compra y contratación de maquinaria, herramientas, materiales y personal verificado.
          </Text>
          <View style={styles.ctaRow}>
            {onExplore && (
              <Pressable
                style={({ hovered, pressed }: any) => [
                  styles.ctaPrimary,
                  IS_WEB && hovered && styles.ctaPrimaryHovered,
                  pressed && styles.ctaPressed,
                ]}
                onPress={onExplore}
              >
                <Text style={styles.ctaPrimaryText}>Explorar catálogo</Text>
              </Pressable>
            )}
            {onSecondary && (
              <Pressable
                style={({ hovered, pressed }: any) => [
                  styles.ctaSecondary,
                  IS_WEB && hovered && styles.ctaSecondaryHovered,
                  pressed && styles.ctaPressed,
                ]}
                onPress={onSecondary}
              >
                <Text style={styles.ctaSecondaryText}>Ver en el mapa</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.trustRow}>
            {TRUST_ITEMS.map(({ icon: Icon, label }) => (
              <View key={label} style={styles.trustItem}>
                <Icon size={14} color={dark.accent} />
                <Text style={styles.trustText}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

// Saca el hero del contenedor centrado de WebAppShell para que la
// foto ocupe todo el ancho del navegador (full-bleed), no una caja. Son
// propiedades CSS puras (vw/calc) que el tipado de ViewStyle no conoce.
// El marginTop negativo cancela el paddingVertical del contenedor de
// WebAppShell para que la foto quede pegada al navbar, sin franja oscura
// de por medio — como el banner de Mercado Libre/Amazon bajo su header.
const fullBleedWeb = {
  width: '100vw',
  marginLeft: 'calc(50% - 50vw)',
  marginRight: 'calc(50% - 50vw)',
  marginTop: -spacing.xxl,
  overflow: 'hidden',
} as any;

// Capa de "fondo con movimiento": una retícula técnica (como un plano de
// obra) más un resplandor cálido detrás del título, en vez del rayado
// diagonal casi imperceptible de antes — visible de un vistazo, sin
// interacción, y sigue respetando prefers-reduced-motion vía @media en
// ensureWebKeyframes.
const driftLayerWeb = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundImage:
    'radial-gradient(circle at 15% 25%, rgba(243,120,32,0.30), transparent 45%),' +
    'linear-gradient(rgba(245,241,234,0.07) 1px, transparent 1px),' +
    'linear-gradient(90deg, rgba(245,241,234,0.07) 1px, transparent 1px)',
  backgroundSize: 'auto, 40px 40px, 40px 40px',
  // Arranca siempre en la esquina superior izquierda de la caja: sin esto,
  // el navegador puede centrar el patrón y la cuadrícula se ve "desfasada"
  // respecto al recorte real de la foto, sobre todo cuando el alto de la
  // caja cambia entre mínimo y el que pide el contenido.
  backgroundPosition: '0 0',
  animationName: 'palJaleDrift',
  animationDuration: '36s',
  animationTimingFunction: 'linear',
  animationIterationCount: 'infinite',
} as any;

const styles = StyleSheet.create({
  // overflow:'hidden' recorta la foto, los degradados y la retícula
  // exactamente a los límites de la caja (nunca se desbordan), y
  // justifyContent:'center' deja el bloque de texto respirando parejo
  // arriba/abajo cuando el contenido cabe holgado en el alto mínimo.
  hero: { width: '100%', justifyContent: 'center', backgroundColor: dark.surface, overflow: 'hidden' },
  heroImage: { resizeMode: 'cover' },
  // paddingHorizontal: spacing.lg en ambos — el mismo inset que usan
  // PillarsRow/catalogSection debajo, para que el título del Hero y los
  // encabezados de las secciones queden alineados en el mismo borde
  // izquierdo (antes el Hero usaba xl/xxxl y se veía corrido).
  heroContent: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xl, maxWidth: 640 },
  heroContentDesktop: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xxxl, maxWidth: 560 },
  heroTitle: {
    color: dark.textPrimary,
    fontFamily: fonts.displayBold,
    fontSize: 33,
    lineHeight: 37,
    letterSpacing: -0.6,
  },
  heroTitleDesktop: { fontSize: 48, lineHeight: 52, letterSpacing: -1 },
  heroSubtitle: {
    color: dark.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.md,
    maxWidth: 420,
  },
  ctaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.xl },
  ctaPrimary: {
    backgroundColor: dark.accent,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 6,
    // Resplandor cálido permanente (no solo al hover) para que el CTA se
    // sienta "iluminado" incluso en una vista estática de la página.
    shadowColor: dark.accent,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 22,
    elevation: 10,
    transitionProperty: 'background-color, transform, box-shadow',
    transitionDuration: '160ms',
    transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
  } as any,
  // No oscurece a accentDark en hover: el texto del botón es dark.surface
  // (casi negro) fijo, y accentDark pierde el contraste de 4.5:1 contra un
  // texto tan oscuro — el lift + sombra ya dan la señal de hover.
  ctaPrimaryHovered: { transform: [{ translateY: -1 }] },
  // Feedback en el instante del press, no solo en hover — confirma que la
  // interfaz "escuchó" el clic antes de que se resuelva la acción.
  ctaPressed: { transform: [{ scale: 0.97 }] } as any,
  ctaPrimaryText: { color: dark.surface, fontWeight: '700', fontSize: 14 },
  ctaSecondary: {
    borderWidth: 1,
    borderColor: 'rgba(245,241,234,0.4)',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 6,
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: '160ms',
    transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
  } as any,
  ctaSecondaryHovered: { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: dark.textPrimary, transform: [{ translateY: -1 }] },
  ctaSecondaryText: { color: dark.textPrimary, fontWeight: '600', fontSize: 14 },
  trustRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, marginTop: spacing.xxl },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  trustText: { color: dark.textSecondary, fontSize: 12.5, fontWeight: '500' },
});
