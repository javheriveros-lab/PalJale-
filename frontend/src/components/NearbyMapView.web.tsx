import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { MapPin } from 'lucide-react-native';
import type { NearbyMapViewProps } from './NearbyMapView';
import { colors, spacing, radii } from '../theme';

const dark = colors.dark;

// Variante web: lista de productos ordenada por cercanía en vez de mapa
// (react-native-maps no tiene mapa real en navegador). Mismo lienzo/
// superficies oscuras que el resto de la pantalla de mapa — antes esta
// lista era la única pieza clara (tarjetas blancas) dentro de una pantalla
// ya oscura.
export default function NearbyMapView({ products, onProductPress }: NearbyMapViewProps) {
  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.listContent}
      data={products}
      keyExtractor={(p) => p.id}
      ListEmptyComponent={<Text style={styles.emptyText}>No hay equipos cerca en este radio.</Text>}
      renderItem={({ item: p }) => (
        <TouchableOpacity style={styles.card} onPress={() => onProductPress(p.id)}>
          {p.image_url ? <Image source={{ uri: p.image_url }} style={styles.cardImage} /> : <View style={[styles.cardImage, styles.cardImagePlaceholder]}><MapPin size={20} color={dark.textMuted} /></View>}
          <View style={styles.cardBody}>
            <Text style={styles.cardTitle} numberOfLines={1}>{p.title}</Text>
            <Text style={styles.cardMeta}>${p.price_mxn?.toLocaleString()} MXN{p.distance_km != null ? ` • ${p.distance_km.toFixed(1)} km` : ''}</Text>
          </View>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: dark.bg },
  listContent: { padding: spacing.lg },
  emptyText: { textAlign: 'center', color: dark.textMuted, marginTop: 40 },
  card: { flexDirection: 'row', backgroundColor: dark.surface, borderWidth: 1, borderColor: dark.border, borderRadius: radii.md, padding: spacing.sm, marginBottom: spacing.sm, alignItems: 'center' },
  cardImage: { width: 64, height: 64, borderRadius: radii.sm, backgroundColor: dark.surfaceAlt },
  cardImagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  cardBody: { flex: 1, marginLeft: spacing.md },
  cardTitle: { fontSize: 15, fontWeight: '700', color: dark.textPrimary },
  cardMeta: { fontSize: 13, color: dark.textSecondary, marginTop: spacing.xs },
});
