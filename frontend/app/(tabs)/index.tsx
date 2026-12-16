import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, FlatList, Image, ActivityIndicator, Alert, Platform, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiClient } from '../../src/api/client';
import { Product, Category, TransactionType } from '../../src/types/models';
import { Package, Star } from 'lucide-react-native';
import { colors, spacing, radii, shadows, fonts } from '../../src/theme';
import { useSearch } from '../../src/contexts/SearchContext';
import Hero from '../../src/components/Hero';
import PillarsRow from '../../src/components/PillarsRow';
import Highlights from '../../src/components/Highlights';
import CategoryTaxonomy from '../../src/components/CategoryTaxonomy';
import ProductCarousel from '../../src/components/ProductCarousel';
import PromoBanner from '../../src/components/PromoBanner';

const CATEGORIES: Category[] = ['maquinaria', 'herramientas', 'materiales', 'personal'];
const TRANSACTIONS: TransactionType[] = ['venta', 'renta'];
const IS_WEB = Platform.OS === 'web';
const CARD_MIN_WIDTH = 230;

type SortKey = 'relevancia' | 'precio-asc' | 'precio-desc';
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'relevancia', label: 'Relevancia' },
  { key: 'precio-asc', label: 'Menor precio' },
  { key: 'precio-desc', label: 'Mayor precio' },
];

function notify(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const { q, inputRef } = useSearch();
  const [category, setCategory] = useState<Category | null>(null);
  const [transactionType, setTransactionType] = useState<TransactionType | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>('relevancia');

  const numColumns = IS_WEB ? Math.max(2, Math.min(6, Math.floor(width / CARD_MIN_WIDTH))) : 1;

  const sortedProducts = useMemo(() => {
    if (sortBy === 'precio-asc') return [...products].sort((a, b) => a.price_mxn - b.price_mxn);
    if (sortBy === 'precio-desc') return [...products].sort((a, b) => b.price_mxn - a.price_mxn);
    return products;
  }, [products, sortBy]);

  // Carruseles con datos reales (nada de "ofertas" inventadas): los mejor
  // valorados y los más recientes, igual que haría cualquier marketplace,
  // pero derivados de los campos que ya existen (rating, created_at).
  const topRated = useMemo(
    () => [...products].filter((p) => p.rating > 0).sort((a, b) => b.rating - a.rating).slice(0, 10),
    [products]
  );
  const newest = useMemo(
    () => [...products].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 10),
    [products]
  );

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const qs = new URLSearchParams();
      if (q) qs.append('q', q);
      if (category) qs.append('category', category);
      if (transactionType) qs.append('transaction_type', transactionType);
      const res = await apiClient(`/api/products?${qs.toString()}`);
      setProducts(Array.isArray(res) ? res : res.items || []);
    } catch (err: any) {
      notify('Error', err.message || 'No se pudieron cargar productos');
      console.error('Error al cargar productos:', err);
    } finally {
      setLoading(false);
    }
  }, [q, category, transactionType]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  function renderItem({ item }: { item: Product }) {
    return (
      <Pressable
        onPress={() => router.push(`/product/${item.id}`)}
        style={({ hovered, pressed }: any) => [
          styles.card,
          IS_WEB && styles.cardWeb,
          IS_WEB && hovered && styles.cardHovered,
          IS_WEB && pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardAccent} />
        <View style={styles.imageWrap}>
          {item.image_url ? (
            <Image source={{ uri: item.image_url }} style={[styles.image, IS_WEB && styles.imageWeb]} />
          ) : (
            <View style={[styles.image, IS_WEB && styles.imageWeb, styles.imagePlaceholder]}><Package size={22} color={colors.dark.textOnLightMuted} /></View>
          )}
          <View style={styles.typePill}>
            <Text style={styles.typePillText}>{item.transaction_type} · {item.category}</Text>
          </View>
          {item.rating > 0 && (
            <View style={styles.ratingPill}>
              <Star size={11} color={colors.dark.gold} fill={colors.dark.gold} />
              <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
            </View>
          )}
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.cardPrice}>${item.price_mxn.toLocaleString()} MXN</Text>
        </View>
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Hero onExplore={() => inputRef.current?.focus()} onSecondary={() => router.push('/map')} />
      <Highlights />
      <PillarsRow selected={category} onSelectCategory={setCategory} />
      <CategoryTaxonomy onSelectCategory={setCategory} />
      <ProductCarousel
        title="Los mejor valorados"
        products={topRated}
        onPressProduct={(item) => router.push(`/product/${item.id}`)}
      />
      <PromoBanner
        title="¿Tienes maquinaria, herramientas o personal disponible?"
        subtitle="Publica tu equipo o tus servicios en Pal Jale y llega a empresas y obras que los necesitan."
        ctaLabel="Publicar en Pal Jale"
        onPress={() => router.push('/provider')}
      />
      <ProductCarousel
        title="Recién publicado"
        products={newest}
        onPressProduct={(item) => router.push(`/product/${item.id}`)}
      />
      <View style={styles.catalogSection}>
        <View style={styles.catalogHeaderRow}>
          <View>
            <Text style={styles.catalogTitle}>Catálogo completo</Text>
            <Text style={styles.catalogCount}>
              {loading ? 'Buscando...' : `${products.length} resultado${products.length === 1 ? '' : 's'}`}
            </Text>
          </View>
          {IS_WEB && (
            <View style={styles.sortRow}>
              <Text style={styles.sortLabel}>Ordenar:</Text>
              {SORTS.map(({ key, label }) => (
                <Pressable
                  key={key}
                  style={({ hovered, pressed }: any) => [
                    styles.sortChip,
                    sortBy === key && styles.sortChipActive,
                    hovered && sortBy !== key && styles.filterChipHovered,
                    pressed && styles.chipPressed,
                  ]}
                  onPress={() => setSortBy(key)}
                >
                  <Text style={[styles.sortText, sortBy === key && styles.sortTextActive]}>{label}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
        <View style={styles.filterRow}>
          <View style={styles.filterChips}>
            <Pressable
              style={({ hovered, pressed }: any) => [
                styles.filterChip,
                !category && styles.filterActive,
                IS_WEB && hovered && !!category && styles.filterChipHovered,
                pressed && styles.chipPressed,
              ]}
              onPress={() => setCategory(null)}
            >
              <Text style={[styles.filterText, !category && styles.filterTextActive]}>Todos</Text>
            </Pressable>
            {CATEGORIES.map((c) => (
              <Pressable
                key={c}
                style={({ hovered, pressed }: any) => [
                  styles.filterChip,
                  category === c && styles.filterActive,
                  IS_WEB && hovered && category !== c && styles.filterChipHovered,
                  pressed && styles.chipPressed,
                ]}
                onPress={() => setCategory(c)}
              >
                <Text style={[styles.filterText, category === c && styles.filterTextActive]}>{c}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.typeChips}>
            {TRANSACTIONS.map((t) => (
              <Pressable
                key={t}
                style={({ hovered, pressed }: any) => [
                  styles.typeChip,
                  transactionType === t && styles.typeActive,
                  IS_WEB && hovered && transactionType !== t && styles.filterChipHovered,
                  pressed && styles.chipPressed,
                ]}
                onPress={() => setTransactionType(transactionType === t ? null : t)}
              >
                <Text style={[styles.typeText, transactionType === t && styles.typeTextActive]}>{t}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
      {loading ? <ActivityIndicator style={styles.loader} color={colors.dark.textOnLight} /> : (
        <FlatList
          data={sortedProducts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={numColumns}
          key={`grid-${numColumns}`}
          columnWrapperStyle={IS_WEB ? styles.row : undefined}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>No se encontraron productos</Text>}
        />
      )}
    </SafeAreaView>
  );
}

const dark = colors.dark;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: dark.bg },
  // Barra de catálogo tipo Mercado Libre/Amazon: título + conteo real de
  // resultados + orden, con los chips de filtro debajo — reemplaza los
  // "5 pilares" (redundantes con CategoryTaxonomy, que ya cubre esa misma
  // navegación por categoría de forma más visual).
  catalogSection: { paddingTop: spacing.sm },
  catalogHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  catalogTitle: { fontSize: 18, fontFamily: fonts.displayBold, color: dark.textOnLight, textTransform: 'uppercase', letterSpacing: 0.3 },
  catalogCount: { fontSize: 12.5, color: dark.textOnLightMuted, marginTop: 2 },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sortLabel: { fontSize: 12, fontWeight: '600', color: dark.textOnLightMuted, marginRight: 2 },
  sortChip: {
    borderWidth: 1,
    borderColor: dark.borderOnLight,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: '150ms',
  } as any,
  // Relleno oscuro (no el dorado translúcido de antes) para que el texto
  // dorado del chip activo se lea bien sobre la arcilla clara.
  sortChipActive: { backgroundColor: dark.surfaceAlt, borderColor: dark.gold },
  // Press feedback compartido por todos los chips (filtro, tipo, orden) —
  // mismo lenguaje táctil en todo el toolbar de catálogo.
  chipPressed: { transform: [{ scale: 0.96 }] } as any,
  sortText: { fontSize: 12, fontWeight: '600', color: dark.textSecondary },
  sortTextActive: { color: dark.gold },
  filterRow: {
    flexDirection: IS_WEB ? 'row' : 'column',
    alignItems: IS_WEB ? 'center' : 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  filterChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterChip: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: dark.borderOnLight,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: '150ms',
  } as any,
  filterChipHovered: { backgroundColor: 'rgba(36,20,8,0.06)' },
  filterActive: { backgroundColor: dark.surfaceAlt, borderColor: dark.surfaceAlt },
  filterText: { fontSize: 12, fontWeight: '600', color: dark.textOnLightMuted, textTransform: 'capitalize' },
  filterTextActive: { color: dark.textPrimary },
  typeChips: { flexDirection: 'row', gap: spacing.sm },
  typeChip: {
    backgroundColor: 'transparent',
    borderRadius: radii.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: dark.borderOnLight,
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: '150ms',
  } as any,
  // Relleno oscuro (no el dorado translúcido de antes) para que el texto
  // dorado del chip activo se lea bien sobre la arcilla clara.
  typeActive: { backgroundColor: dark.surfaceAlt, borderColor: dark.gold },
  typeText: { fontSize: 12, fontWeight: '600', color: dark.textOnLightMuted, textTransform: 'capitalize' },
  typeTextActive: { color: dark.gold },
  loader: { marginTop: 40 },
  list: { padding: spacing.lg, paddingBottom: 40 },
  row: { gap: spacing.md },
  // Tarjeta blanca de verdad (no café oscuro) con borde cálido finito —
  // el patrón de escaneo de Mercado Libre: foto, título negro, precio
  // negro en negritas, el dorado queda solo como detalle (tira, borde al
  // pasar el mouse, estrella de rating), nunca como color de texto chico.
  card: { flex: 1, backgroundColor: dark.cardBg, borderRadius: radii.lg, marginBottom: spacing.md, overflow: 'hidden', borderWidth: 1, borderColor: dark.cardBorder },
  cardAccent: { height: 3, width: '100%', backgroundColor: dark.gold },
  cardWeb: {
    ...shadows.sm,
    transitionProperty: 'transform, box-shadow',
    transitionDuration: '160ms',
    transitionTimingFunction: 'ease-out',
  } as any,
  cardHovered: { transform: [{ translateY: -3 }], borderColor: dark.gold, ...shadows.md },
  cardPressed: { transform: [{ scale: 0.98 }] } as any,
  imageWrap: { position: 'relative' },
  image: { width: '100%', height: 140, backgroundColor: dark.placeholder },
  imageWeb: { height: 150 },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  typePill: { position: 'absolute', top: spacing.sm, left: spacing.sm, backgroundColor: 'rgba(21,17,13,0.78)', borderRadius: radii.sm, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  typePillText: { fontSize: 10, fontWeight: '700', color: dark.gold, textTransform: 'uppercase', letterSpacing: 0.3 },
  ratingPill: { position: 'absolute', top: spacing.sm, right: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(21,17,13,0.78)', borderRadius: radii.sm, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  ratingText: { fontSize: 11, fontWeight: '700', color: dark.textPrimary },
  cardBody: { padding: spacing.md },
  cardTitle: { fontSize: 14, fontWeight: '600', color: dark.textOnLight, lineHeight: 18 },
  cardPrice: { fontSize: 18, fontFamily: fonts.displayBold, color: dark.textOnLight, marginTop: spacing.sm, fontVariant: ['tabular-nums'] },
  empty: { textAlign: 'center', color: dark.textOnLightMuted, marginTop: 40 },
});
