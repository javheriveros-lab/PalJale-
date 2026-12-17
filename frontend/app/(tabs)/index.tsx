import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet, FlatList, Image, ActivityIndicator, Alert, Platform, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { apiClient } from '../../src/api/client';
import { Product, Category, TransactionType } from '../../src/types/models';
import { Package, Star, MapPin, FileCheck2, Zap, ChevronRight } from 'lucide-react-native';
import { colors, spacing, radii, shadows, fonts } from '../../src/theme';
import { useSearch } from '../../src/contexts/SearchContext';
import Hero from '../../src/components/Hero';
import PillarsRow, { CategoryCounts } from '../../src/components/PillarsRow';

const CATEGORIES: Category[] = ['maquinaria', 'herramientas', 'personal', 'transporte', 'materiales'];
const TRANSACTIONS: TransactionType[] = ['venta', 'renta'];
const IS_WEB = Platform.OS === 'web';
// Misma lección que en PillarsRow: el catálogo vive dentro del contenedor
// de WebAppShell, que se limita a 1280px y se centra — si calculáramos el
// ancho de tarjeta con el ancho crudo de la ventana, en pantallas anchas
// saldrían tarjetas más grandes de lo que en realidad cabe en la fila.
const MAX_CONTENT_WIDTH = 1280;
const CARD_GAP = spacing.md;
// Alto de imagen fijo (proporción, no aspectRatio) para que cada tarjeta
// de la rejilla tenga exactamente el mismo alto de foto sin importar el
// contenido del cuerpo — mismo principio que resolvió la asimetría de
// PillarsRow.
const IMAGE_RATIO = 0.75;

// Franja de widgets reales cerca del catálogo (distinta de la del Hero):
// el mapa de equipos cercanos, el contrato digital en PDF (/api/contracts)
// y el formulario de publicación de una sola pantalla ya existen — nada de
// "tiempo real" ni "24/7" que no se pueda verificar en el código.
const CATALOG_TRUST_ITEMS = [
  { icon: MapPin, label: 'Equipos cerca de ti' },
  { icon: FileCheck2, label: 'Contratos digitales' },
  { icon: Zap, label: 'Publica en minutos' },
];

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
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const { q, inputRef } = useSearch();
  const [category, setCategory] = useState<Category | null>(null);
  const [transactionType, setTransactionType] = useState<TransactionType | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>('relevancia');
  const [categoryCounts, setCategoryCounts] = useState<CategoryCounts | null>(null);
  const [catalogTotal, setCatalogTotal] = useState<number | null>(null);

  // Rejilla de 3 columnas en escritorio ancho, 2 en tablet/escritorio
  // angosto, 1 en móvil — nunca una sola columna ancha con espacio vacío.
  const { width } = useWindowDimensions();
  const numColumns = IS_WEB ? (width >= 1040 ? 3 : width >= 700 ? 2 : 1) : 1;
  const containerWidth = Math.min(width, MAX_CONTENT_WIDTH);
  const cardWidth =
    numColumns > 1
      ? (containerWidth - spacing.lg * 2 - CARD_GAP * (numColumns - 1)) / numColumns
      : containerWidth - spacing.lg * 2;
  const imageHeight = Math.round(cardWidth * IMAGE_RATIO);

  const sortedProducts = useMemo(() => {
    if (sortBy === 'precio-asc') return [...products].sort((a, b) => a.price_mxn - b.price_mxn);
    if (sortBy === 'precio-desc') return [...products].sort((a, b) => b.price_mxn - a.price_mxn);
    return products;
  }, [products, sortBy]);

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

  // Conteo real por categoría (y total del catálogo) para los pilares — una
  // sola carga independiente de los filtros, calculada en el backend.
  useEffect(() => {
    apiClient('/api/products/category-counts')
      .then((res) => { setCategoryCounts(res.categories || {}); setCatalogTotal(res.total ?? null); })
      .catch((err) => console.error('Error al cargar conteos de categoría:', err));
  }, []);

  function renderItem({ item }: { item: Product }) {
    const excerpt = item.description?.trim();
    // "Personal" son profesionales, no equipo: "renta · personal" se lee
    // como si se rentara a una persona. La etiqueta real de transacción
    // sigue intacta en el objeto (filtros, orden, backend no cambian).
    const pillText = item.category === 'personal' ? 'Contratación de personal' : `${item.transaction_type} · ${item.category}`;
    return (
      <Pressable
        onPress={() => router.push(`/product/${item.id}`)}
        style={({ hovered, pressed }: any) => [
          styles.card,
          { width: cardWidth },
          IS_WEB && styles.cardWeb,
          IS_WEB && hovered && styles.cardHovered,
          IS_WEB && pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.cardAccent} />
        <View style={[styles.imageWrap, { height: imageHeight }]}>
          {item.image_url ? (
            <Image source={{ uri: item.image_url }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={[styles.image, styles.imagePlaceholder]}><Package size={22} color={colors.dark.textSecondary} /></View>
          )}
          <View style={styles.typePill}>
            <Text style={styles.typePillText}>{pillText}</Text>
          </View>
          {item.rating > 0 && (
            <View style={styles.ratingPill}>
              <Star size={11} color={colors.dark.accent} fill={colors.dark.accent} />
              <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
            </View>
          )}
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          {excerpt ? <Text style={styles.cardExcerpt} numberOfLines={2}>{excerpt}</Text> : null}
        </View>
        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.cardPrice}>${item.price_mxn.toLocaleString()} MXN</Text>
            {item.deposit_mxn ? (
              <Text style={styles.cardDeposit}>+ ${item.deposit_mxn.toLocaleString()} depósito</Text>
            ) : null}
          </View>
          <View style={styles.cardCta}>
            <Text style={styles.cardCtaText}>Ver detalle</Text>
            <ChevronRight size={13} color={colors.dark.accent} />
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Hero onExplore={() => inputRef.current?.focus()} onSecondary={() => router.push('/map')} />
      <PillarsRow
        selected={category}
        onSelectCategory={setCategory}
        onSeeAll={() => setCategory(null)}
        counts={categoryCounts}
        total={catalogTotal}
      />
      <View style={styles.catalogSection}>
        <View style={styles.trustRow}>
          {CATALOG_TRUST_ITEMS.map(({ icon: Icon, label }) => (
            <View key={label} style={styles.trustItem}>
              <Icon size={14} color={dark.accent} />
              <Text style={styles.trustText}>{label}</Text>
            </View>
          ))}
        </View>
        <View style={styles.catalogHeaderRow}>
          <View>
            <Text style={styles.catalogTitle}>Equipos disponibles</Text>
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
      {loading ? <ActivityIndicator style={styles.loader} color={colors.dark.textPrimary} /> : (
        <FlatList
          key={`grid-${numColumns}`}
          data={sortedProducts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          numColumns={numColumns}
          columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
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
  // Barra de catálogo: franja de widgets reales, título + conteo real de
  // resultados + orden, con los chips de filtro debajo. El selector visual
  // de categoría vive arriba en PillarsRow; esta barra es el control fino
  // (orden, tipo de transacción) sobre el grid completo.
  catalogSection: { paddingTop: spacing.sm },
  trustRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    marginBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: dark.border,
  },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  trustText: { color: dark.textSecondary, fontSize: 12.5, fontWeight: '600' },
  catalogHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  catalogTitle: { fontSize: 18, fontFamily: fonts.displayBold, color: dark.textPrimary, textTransform: 'uppercase', letterSpacing: 0.3 },
  catalogCount: { fontSize: 12.5, color: dark.textSecondary, marginTop: 2 },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sortLabel: { fontSize: 12, fontWeight: '600', color: dark.textSecondary, marginRight: 2 },
  sortChip: {
    borderWidth: 1,
    borderColor: dark.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: '150ms',
  } as any,
  sortChipActive: { backgroundColor: dark.surfaceAlt, borderColor: dark.accent },
  // Press feedback compartido por todos los chips (filtro, tipo, orden) —
  // mismo lenguaje táctil en todo el toolbar de catálogo.
  chipPressed: { transform: [{ scale: 0.96 }] } as any,
  sortText: { fontSize: 12, fontWeight: '600', color: dark.textSecondary },
  sortTextActive: { color: dark.accent },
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
    borderColor: dark.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: '150ms',
  } as any,
  filterChipHovered: { backgroundColor: 'rgba(36,20,8,0.06)' },
  filterActive: { backgroundColor: dark.surfaceAlt, borderColor: dark.surfaceAlt },
  filterText: { fontSize: 12, fontWeight: '600', color: dark.textSecondary, textTransform: 'capitalize' },
  filterTextActive: { color: dark.textPrimary },
  typeChips: { flexDirection: 'row', gap: spacing.sm },
  typeChip: {
    backgroundColor: 'transparent',
    borderRadius: radii.full,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: dark.border,
    transitionProperty: 'background-color, border-color, transform',
    transitionDuration: '150ms',
  } as any,
  typeActive: { backgroundColor: dark.surfaceAlt, borderColor: dark.accent },
  typeText: { fontSize: 12, fontWeight: '600', color: dark.textSecondary, textTransform: 'capitalize' },
  typeTextActive: { color: dark.accent },
  loader: { marginTop: 40 },
  list: { padding: spacing.lg, paddingBottom: 40 },
  row: { gap: CARD_GAP },
  // Tarjeta vertical de grafito (un tono más clara que el lienzo): foto
  // arriba con proporción fija, cuerpo con título + extracto, y un pie con
  // precio + CTA separado por una línea — el naranja de marca queda solo
  // como detalle (tira, borde al pasar el mouse, CTA), nunca como color de
  // texto chico.
  card: { backgroundColor: dark.surface, borderRadius: radii.lg, marginBottom: spacing.md, overflow: 'hidden', borderWidth: 1, borderColor: dark.border },
  cardAccent: { height: 3, width: '100%', backgroundColor: dark.accent },
  cardWeb: {
    ...shadows.sm,
    transitionProperty: 'transform, box-shadow',
    transitionDuration: '160ms',
    transitionTimingFunction: 'ease-out',
  } as any,
  cardHovered: { transform: [{ translateY: -3 }], borderColor: dark.accent, ...shadows.md },
  cardPressed: { transform: [{ scale: 0.98 }] } as any,
  // El alto se fija en línea (IMAGE_RATIO × ancho de tarjeta) — nunca
  // aspectRatio ni flex-stretch, por la misma razón que en PillarsRow.
  imageWrap: { position: 'relative', width: '100%' },
  image: { width: '100%', height: '100%', backgroundColor: dark.surfaceAlt },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  typePill: { position: 'absolute', top: spacing.sm, left: spacing.sm, backgroundColor: 'rgba(21,17,13,0.78)', borderRadius: radii.sm, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  typePillText: { fontSize: 10, fontWeight: '700', color: dark.accent, textTransform: 'uppercase', letterSpacing: 0.3 },
  ratingPill: { position: 'absolute', top: spacing.sm, right: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(21,17,13,0.78)', borderRadius: radii.sm, paddingHorizontal: spacing.sm, paddingVertical: 3 },
  ratingText: { fontSize: 11, fontWeight: '700', color: dark.textPrimary },
  cardBody: { paddingHorizontal: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.sm },
  cardTitle: { fontSize: 14, fontWeight: '600', color: dark.textPrimary, lineHeight: 18 },
  cardExcerpt: { fontSize: 12.5, color: dark.textSecondary, lineHeight: 17, marginTop: spacing.xs },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: dark.border,
  },
  cardPrice: { fontSize: 17, fontFamily: fonts.displayBold, color: dark.textPrimary, fontVariant: ['tabular-nums'] },
  cardDeposit: { fontSize: 11, color: dark.textSecondary, marginTop: 2 },
  cardCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: dark.surfaceAlt,
    borderWidth: 1,
    borderColor: dark.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  cardCtaText: { fontSize: 12, fontWeight: '700', color: dark.accent },
  empty: { textAlign: 'center', color: dark.textSecondary, marginTop: 40 },
});
