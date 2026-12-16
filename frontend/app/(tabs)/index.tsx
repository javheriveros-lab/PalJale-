import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, FlatList, Image, ActivityIndicator, Alert, Platform, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiClient } from '../../src/api/client';
import { Product, Category, TransactionType } from '../../src/types/models';
import { Search, Package, Star, Truck, Wrench, HardHat, LayoutGrid } from 'lucide-react-native';
import { colors, spacing, radii, shadows, fonts } from '../../src/theme';
import Hero from '../../src/components/Hero';
import CategoryTaxonomy from '../../src/components/CategoryTaxonomy';

const CATEGORIES: Category[] = ['maquinaria', 'herramientas', 'materiales', 'personal'];
const TRANSACTIONS: TransactionType[] = ['venta', 'renta'];
const IS_WEB = Platform.OS === 'web';
const CARD_MIN_WIDTH = 230;

// Los "5 pilares" del catálogo: las 4 categorías reales con las que de
// hecho se puede filtrar, más un quinto cuadro que quita el filtro en vez
// de inventar una categoría que no existe en el modelo de datos.
const PILLARS: { key: Category | null; label: string; icon: typeof Truck }[] = [
  { key: 'maquinaria', label: 'Maquinaria Pesada', icon: Truck },
  { key: 'herramientas', label: 'Herramientas', icon: Wrench },
  { key: 'materiales', label: 'Materiales', icon: Package },
  { key: 'personal', label: 'Personal', icon: HardHat },
  { key: null, label: 'Todo el catálogo', icon: LayoutGrid },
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
  const [q, setQ] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [transactionType, setTransactionType] = useState<TransactionType | null>(null);
  const searchInputRef = useRef<TextInput>(null);

  const numColumns = IS_WEB ? Math.max(2, Math.min(6, Math.floor(width / CARD_MIN_WIDTH))) : 1;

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
        style={({ hovered }: any) => [styles.card, IS_WEB && styles.cardWeb, IS_WEB && hovered && styles.cardHovered]}
      >
        <View style={styles.imageWrap}>
          {item.image_url ? (
            <Image source={{ uri: item.image_url }} style={[styles.image, IS_WEB && styles.imageWeb]} />
          ) : (
            <View style={[styles.image, IS_WEB && styles.imageWeb, styles.imagePlaceholder]}><Package size={22} color={colors.dark.textMuted} /></View>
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
      <Hero onExplore={() => searchInputRef.current?.focus()} onSecondary={() => router.push('/map')} />
      <View style={[styles.searchBox, IS_WEB && stickySearchWeb]}>
        <Search size={18} color={colors.textMuted} />
        <TextInput
          ref={searchInputRef}
          style={styles.searchInput}
          placeholder="Buscar equipos..."
          placeholderTextColor={colors.textPlaceholder}
          value={q}
          onChangeText={setQ}
        />
      </View>
      <View style={styles.pillarsRow}>
        {PILLARS.map(({ key, label, icon: Icon }) => {
          const active = category === key;
          return (
            <Pressable
              key={label}
              style={({ hovered }: any) => [styles.pillarCard, active && styles.pillarCardActive, IS_WEB && hovered && !active && styles.pillarCardHovered]}
              onPress={() => setCategory(key)}
            >
              <View style={[styles.pillarIconWrap, active && styles.pillarIconWrapActive]}>
                <Icon size={20} color={active ? dark.bg : dark.gold} />
              </View>
              <Text style={[styles.pillarLabel, active && styles.pillarLabelActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      <CategoryTaxonomy onSelectCategory={setCategory} />
      <View style={styles.filterRow}>
        <View style={styles.filterChips}>
          <Pressable style={({ hovered }: any) => [styles.filterChip, !category && styles.filterActive, IS_WEB && hovered && !!category && styles.filterChipHovered]} onPress={() => setCategory(null)}>
            <Text style={[styles.filterText, !category && styles.filterTextActive]}>Todos</Text>
          </Pressable>
          {CATEGORIES.map((c) => (
            <Pressable key={c} style={({ hovered }: any) => [styles.filterChip, category === c && styles.filterActive, IS_WEB && hovered && category !== c && styles.filterChipHovered]} onPress={() => setCategory(c)}>
              <Text style={[styles.filterText, category === c && styles.filterTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.typeChips}>
          {TRANSACTIONS.map((t) => (
            <Pressable key={t} style={({ hovered }: any) => [styles.typeChip, transactionType === t && styles.typeActive, IS_WEB && hovered && transactionType !== t && styles.filterChipHovered]} onPress={() => setTransactionType(transactionType === t ? null : t)}>
              <Text style={[styles.typeText, transactionType === t && styles.typeTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {loading ? <ActivityIndicator style={styles.loader} color={colors.dark.gold} /> : (
        <FlatList
          data={products}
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

// "position: sticky" es CSS puro que el tipado de ViewStyle no conoce —
// mantiene la barra de búsqueda visible al hacer scroll, pegada justo
// debajo del navbar (que ya no forma parte del área que hace scroll).
const stickySearchWeb = { position: 'sticky', top: 0 } as any;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: dark.bg },
  // Tarjeta blanca "flotante" superpuesta al borde inferior del hero —
  // el único elemento claro en una página oscura, como en la referencia.
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: -22,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
    ...shadows.lg,
    zIndex: 20,
  },
  searchInput: { flex: 1, paddingVertical: 14, marginLeft: spacing.md, fontSize: 15, color: colors.textPrimary },
  // Los 5 "pilares" — organización tipo Mercado Libre: un cuadro grande y
  // clicleable por categoría real, más "Todo el catálogo" para quitar el
  // filtro, en vez de los chips chicos de antes como única forma de filtrar.
  pillarsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  pillarCard: {
    flexGrow: 1,
    flexBasis: IS_WEB ? 160 : '30%',
    minWidth: IS_WEB ? 160 : 100,
    alignItems: 'center',
    backgroundColor: dark.surface,
    borderWidth: 1,
    borderColor: dark.border,
    borderRadius: radii.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  pillarCardHovered: { borderColor: dark.gold },
  pillarCardActive: { backgroundColor: dark.goldSoft, borderColor: dark.gold },
  pillarIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: dark.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  pillarIconWrapActive: { backgroundColor: dark.gold },
  pillarLabel: { fontSize: 12.5, fontWeight: '600', color: dark.textSecondary, textAlign: 'center' },
  pillarLabelActive: { color: dark.textPrimary },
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
  filterChip: { backgroundColor: 'transparent', borderWidth: 1, borderColor: dark.border, borderRadius: radii.full, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  filterChipHovered: { backgroundColor: 'rgba(255,255,255,0.06)' },
  filterActive: { backgroundColor: dark.surfaceAlt, borderColor: dark.surfaceAlt },
  filterText: { fontSize: 12, fontWeight: '600', color: dark.textSecondary, textTransform: 'capitalize' },
  filterTextActive: { color: dark.textPrimary },
  typeChips: { flexDirection: 'row', gap: spacing.sm },
  typeChip: { backgroundColor: 'transparent', borderRadius: radii.full, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs, borderWidth: 1, borderColor: dark.border },
  typeActive: { backgroundColor: dark.goldSoft, borderColor: dark.gold },
  typeText: { fontSize: 12, fontWeight: '600', color: dark.textSecondary, textTransform: 'capitalize' },
  typeTextActive: { color: dark.gold },
  loader: { marginTop: 40 },
  list: { padding: spacing.lg, paddingBottom: 40 },
  row: { gap: spacing.md },
  card: { flex: 1, backgroundColor: dark.surface, borderRadius: radii.lg, marginBottom: spacing.md, overflow: 'hidden', borderWidth: 1, borderColor: dark.border },
  cardWeb: {
    ...shadows.sm,
    transitionProperty: 'transform, box-shadow',
    transitionDuration: '160ms',
    transitionTimingFunction: 'ease-out',
  } as any,
  cardHovered: { transform: [{ translateY: -3 }], borderColor: dark.gold, ...shadows.md },
  imageWrap: { position: 'relative' },
  image: { width: '100%', height: 140, backgroundColor: dark.surfaceAlt },
  imageWeb: { height: 150 },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  typePill: { position: 'absolute', top: spacing.sm, left: spacing.sm, backgroundColor: 'rgba(21,17,13,0.78)', borderRadius: radii.sm, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  typePillText: { fontSize: 10, fontWeight: '700', color: dark.gold, textTransform: 'uppercase', letterSpacing: 0.3 },
  ratingPill: { position: 'absolute', top: spacing.sm, right: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(21,17,13,0.78)', borderRadius: radii.sm, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  ratingText: { fontSize: 11, fontWeight: '700', color: dark.textPrimary },
  cardBody: { padding: spacing.md },
  cardTitle: { fontSize: 14, fontWeight: '600', color: dark.textPrimary, lineHeight: 18 },
  cardPrice: { fontSize: 18, fontFamily: fonts.displayBold, color: dark.gold, marginTop: spacing.sm },
  empty: { textAlign: 'center', color: dark.textMuted, marginTop: 40 },
});
