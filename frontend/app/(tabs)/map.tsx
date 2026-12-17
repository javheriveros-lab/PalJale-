import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { getNearbyProducts } from '../../src/api/products';
import { useRouter } from 'expo-router';
import { SlidersHorizontal, Navigation } from 'lucide-react-native';
import NearbyMapView from '../../src/components/NearbyMapView';
import { colors, spacing, radii } from '../../src/theme';

const dark = colors.dark;

export default function MapScreen() {
  const router = useRouter();
  const [region, setRegion] = useState({ latitude: 19.4326, longitude: -99.1332, latitudeDelta: 0.0922, longitudeDelta: 0.0421 });
  const [radius, setRadius] = useState(10);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const categories = ['maquinaria', 'herramientas', 'personal', 'transporte', 'materiales'];

  const loadProducts = useCallback(async (lat: number, lng: number) => {
    try { setLoading(true); const res = await getNearbyProducts({ lat, lng, max_km: radius, category: selectedCategory || undefined, limit: 50 }); setProducts(res.items || []); }
    catch (err: any) { Alert.alert('Error', err.message); } finally { setLoading(false); }
  }, [radius, selectedCategory]);

  const getCurrentLocation = useCallback(async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permiso requerido', 'Activa la ubicación'); return; }
    const loc = await Location.getCurrentPositionAsync({});
    const coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude, latitudeDelta: 0.0922, longitudeDelta: 0.0421 };
    setRegion(coords); loadProducts(coords.latitude, coords.longitude);
  }, [loadProducts]);

  // eslint-disable-next-line react-hooks/exhaustive-deps -- solo debe correr una vez al montar, no en cada cambio de filtro
  useEffect(() => { getCurrentLocation(); }, []);

  useEffect(() => { loadProducts(region.latitude, region.longitude); }, [loadProducts]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Equipos cercanos</Text>
        <TouchableOpacity onPress={getCurrentLocation} style={styles.locBtn}><Navigation size={20} color={dark.surface} /></TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={styles.filterContent}>
        <TouchableOpacity style={[styles.filterChip, !selectedCategory && styles.filterActive]} onPress={() => setSelectedCategory(null)}><Text style={[styles.filterText, !selectedCategory && styles.filterTextActive]}>Todos</Text></TouchableOpacity>
        {categories.map((c) => <TouchableOpacity key={c} style={[styles.filterChip, selectedCategory === c && styles.filterActive]} onPress={() => setSelectedCategory(c)}><Text style={[styles.filterText, selectedCategory === c && styles.filterTextActive]}>{c}</Text></TouchableOpacity>)}
      </ScrollView>
      <View style={styles.radiusRow}>
        <SlidersHorizontal size={16} color={dark.textSecondary} /><Text style={styles.radiusLabel}>Radio: {radius} km</Text>
        {[5, 10, 20, 50].map((r) => <TouchableOpacity key={r} style={[styles.radiusChip, radius === r && styles.radiusActive]} onPress={() => setRadius(r)}><Text style={[styles.radiusText, radius === r && styles.radiusTextActive]}>{r} km</Text></TouchableOpacity>)}
      </View>
      <NearbyMapView
        region={region}
        radius={radius}
        products={products}
        onRegionChangeComplete={setRegion}
        onProductPress={(id) => router.push(`/product/${id}`)}
      />
      {loading && <View style={styles.overlayLoading}><ActivityIndicator color={dark.accent} /></View>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Mismo lienzo/superficies/acento que Hero y el catálogo — antes esta
  // pantalla usaba un fondo claro y colores sueltos (#fff, #333, #F37820 a
  // mano) que no coincidían con ningún tema real de la app ni con el
  // tema oscuro al que se llega desde "Ver en el mapa" del Hero.
  container: { flex: 1, backgroundColor: dark.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: dark.surface,
    borderBottomWidth: 1,
    borderBottomColor: dark.border,
  },
  title: { fontSize: 18, fontWeight: '700', color: dark.textPrimary },
  // 44x44: tamaño táctil mínimo recomendado (antes 36x36), para que el
  // botón de "mi ubicación" sea cómodo de tocar con el pulgar en móvil.
  locBtn: { backgroundColor: dark.accent, borderRadius: radii.full, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  filterBar: { maxHeight: 50, backgroundColor: dark.surface, paddingVertical: spacing.sm },
  filterContent: { paddingHorizontal: spacing.md },
  filterChip: { backgroundColor: dark.surfaceAlt, borderWidth: 1, borderColor: dark.border, borderRadius: radii.full, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, marginRight: spacing.sm },
  filterActive: { backgroundColor: dark.accent, borderColor: dark.accent },
  filterText: { fontSize: 12, fontWeight: '600', color: dark.textSecondary, textTransform: 'capitalize' },
  // Texto oscuro (no blanco) sobre el acento naranja: mismo criterio que
  // los CTA del Hero — dark.accent no llega a 4.5:1 con texto blanco.
  filterTextActive: { color: dark.surface },
  radiusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: dark.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: dark.border,
  },
  radiusLabel: { fontSize: 13, color: dark.textSecondary, marginLeft: spacing.sm, marginRight: spacing.md },
  radiusChip: { backgroundColor: dark.surfaceAlt, borderWidth: 1, borderColor: dark.border, borderRadius: radii.md, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, marginRight: spacing.xs },
  radiusActive: { backgroundColor: dark.accent, borderColor: dark.accent },
  radiusText: { fontSize: 11, color: dark.textSecondary, fontWeight: '600' },
  radiusTextActive: { color: dark.surface },
  overlayLoading: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    backgroundColor: dark.surface,
    borderWidth: 1,
    borderColor: dark.border,
    borderRadius: radii.full,
    padding: spacing.sm,
  },
});
