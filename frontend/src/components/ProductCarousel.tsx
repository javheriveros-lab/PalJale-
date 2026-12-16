import React from 'react';
import { View, Text, Pressable, Image, StyleSheet, FlatList, Platform } from 'react-native';
import { Package, Star } from 'lucide-react-native';
import { colors, spacing, radii, shadows, fonts } from '../theme';
import { Product } from '../types/models';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;
const CARD_WIDTH = 190;

interface Props {
  title: string;
  products: Product[];
  onPressProduct: (product: Product) => void;
}

// Carrusel horizontal de productos reales (sin inventar "ofertas" ni
// porcentajes de descuento: solo título, precio, rating y tipo que ya
// vienen del backend) — hace el papel de las filas "Inspirado en..." /
// "También puede interesarte" de la referencia, con datos reales.
export default function ProductCarousel({ title, products, onPressProduct }: Props) {
  if (products.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.accent} />
          <Text style={styles.title}>{title}</Text>
        </View>
      </View>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onPressProduct(item)}
            style={({ hovered, pressed }: any) => [
              styles.card,
              IS_WEB && hovered && styles.cardHovered,
              pressed && styles.cardPressed,
            ]}
          >
            <View style={styles.cardAccent} />
            <View style={styles.imageWrap}>
              {item.image_url ? (
                <Image source={{ uri: item.image_url }} style={styles.image} />
              ) : (
                <View style={[styles.image, styles.imagePlaceholder]}>
                  <Package size={20} color={dark.textOnLightMuted} />
                </View>
              )}
              {item.rating > 0 && (
                <View style={styles.ratingPill}>
                  <Star size={10} color={dark.gold} fill={dark.gold} />
                  <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
                </View>
              )}
            </View>
            <View style={styles.body}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
              <Text style={styles.cardPrice}>${item.price_mxn.toLocaleString()} MXN</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: spacing.xxl },
  header: { paddingHorizontal: spacing.lg, marginBottom: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  accent: { width: 4, height: 18, borderRadius: 2, backgroundColor: dark.gold },
  // Título directo sobre la arcilla (sin tarjeta debajo): texto oscuro, no
  // el crema que usan las superficies oscuras.
  title: { fontSize: 15, fontWeight: '700', color: dark.textOnLight, textTransform: 'uppercase', letterSpacing: 0.4 },
  list: { paddingHorizontal: spacing.lg, gap: spacing.md },
  // Misma tarjeta blanca que el grid principal: foto, texto negro, precio
  // negro en negritas — el dorado se queda como tira/borde/estrella.
  card: {
    width: CARD_WIDTH,
    backgroundColor: dark.cardBg,
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: dark.cardBorder,
    ...shadows.sm,
    transitionProperty: 'transform, box-shadow',
    transitionDuration: '160ms',
    transitionTimingFunction: 'ease-out',
  } as any,
  cardHovered: { transform: [{ translateY: -3 }], borderColor: dark.gold, ...shadows.md },
  cardPressed: { transform: [{ scale: 0.98 }] } as any,
  cardAccent: { height: 3, width: '100%', backgroundColor: dark.gold },
  imageWrap: { position: 'relative' },
  image: { width: '100%', height: 120, backgroundColor: dark.placeholder },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  ratingPill: { position: 'absolute', top: spacing.xs, right: spacing.xs, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(21,17,13,0.78)', borderRadius: radii.sm, paddingHorizontal: spacing.xs, paddingVertical: 2 },
  ratingText: { fontSize: 10.5, fontWeight: '700', color: dark.textPrimary },
  body: { padding: spacing.sm },
  cardTitle: { fontSize: 12.5, fontWeight: '600', color: dark.textOnLight, lineHeight: 16, minHeight: 32 },
  cardPrice: { fontSize: 15, fontFamily: fonts.displayBold, color: dark.textOnLight, marginTop: spacing.xs, fontVariant: ['tabular-nums'] },
});
