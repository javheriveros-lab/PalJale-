import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, Alert, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import { MapPin, Navigation } from 'lucide-react-native';
import { colors } from '../theme';

const { width } = Dimensions.get('window');
const dark = colors.dark;

interface Props {
  onLocationSelect: (lat: number, lng: number, address: string) => void;
  initialLat?: number;
  initialLng?: number;
  // 'light' (por defecto) para los formularios claros de proveedor
  // (publicar/editar producto); 'dark' para incrustarlo en una pantalla de
  // tema oscuro (ficha de producto) sin que quede como una tarjeta blanca
  // suelta en medio del lienzo carbón.
  variant?: 'light' | 'dark';
}

// Variante web: react-native-maps no tiene mapa real en navegador y
// Location.reverseGeocodeAsync tampoco está soportado en web. En vez de
// arrastrar un pin, se captura lat/lng con inputs numéricos o el botón de
// geolocalización del navegador (expo-location sí soporta eso en web).
export default function MapPicker({ onLocationSelect, initialLat, initialLng, variant = 'light' }: Props) {
  const isDark = variant === 'dark';
  const [lat, setLat] = useState(initialLat != null ? String(initialLat) : '');
  const [lng, setLng] = useState(initialLng != null ? String(initialLng) : '');
  const [locating, setLocating] = useState(false);

  function commit(newLat: number, newLng: number) {
    onLocationSelect(newLat, newLng, `${newLat.toFixed(5)}, ${newLng.toFixed(5)}`);
  }

  async function useCurrentLocation() {
    try {
      setLocating(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permiso denegado', 'Activa la ubicación en el navegador'); return; }
      const loc = await Location.getCurrentPositionAsync({});
      setLat(String(loc.coords.latitude));
      setLng(String(loc.coords.longitude));
      commit(loc.coords.latitude, loc.coords.longitude);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo obtener tu ubicación');
    } finally {
      setLocating(false);
    }
  }

  function handleManualChange(nextLat: string, nextLng: string) {
    setLat(nextLat);
    setLng(nextLng);
    const parsedLat = parseFloat(nextLat);
    const parsedLng = parseFloat(nextLng);
    if (!isNaN(parsedLat) && !isNaN(parsedLng)) commit(parsedLat, parsedLng);
  }

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <TouchableOpacity style={[styles.locateBtn, isDark && styles.locateBtnDark]} onPress={useCurrentLocation} disabled={locating}>
        {locating ? (
          <ActivityIndicator color={isDark ? dark.surface : '#fff'} size="small" />
        ) : (
          <Navigation size={18} color={isDark ? dark.surface : '#fff'} />
        )}
        <Text style={[styles.locateBtnText, isDark && styles.locateBtnTextDark]}>{locating ? 'Obteniendo ubicación...' : 'Usar mi ubicación actual'}</Text>
      </TouchableOpacity>
      <Text style={[styles.orText, isDark && styles.orTextDark]}>o ingresa las coordenadas manualmente:</Text>
      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={[styles.label, isDark && styles.labelDark]}>Latitud</Text>
          <TextInput
            style={[styles.input, isDark && styles.inputDark]}
            keyboardType="numeric"
            value={lat}
            onChangeText={(v) => handleManualChange(v, lng)}
            placeholder="19.4326"
            placeholderTextColor={isDark ? dark.textMuted : '#9ca3af'}
          />
        </View>
        <View style={styles.field}>
          <Text style={[styles.label, isDark && styles.labelDark]}>Longitud</Text>
          <TextInput
            style={[styles.input, isDark && styles.inputDark]}
            keyboardType="numeric"
            value={lng}
            onChangeText={(v) => handleManualChange(lat, v)}
            placeholder="-99.1332"
            placeholderTextColor={isDark ? dark.textMuted : '#9ca3af'}
          />
        </View>
      </View>
      {lat && lng && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng)) && (
        <View style={styles.previewRow}>
          <MapPin size={16} color={isDark ? dark.accent : '#F37820'} />
          <Text style={[styles.previewText, isDark && styles.previewTextDark]}>{parseFloat(lat).toFixed(5)}, {parseFloat(lng).toFixed(5)}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width, maxWidth: 480, alignSelf: 'center', backgroundColor: '#f9fafb', borderRadius: 12, padding: 16 },
  containerDark: { backgroundColor: dark.surfaceAlt, borderWidth: 1, borderColor: dark.border },
  locateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F37820', borderRadius: 10, paddingVertical: 12, marginBottom: 12 },
  locateBtnDark: { backgroundColor: dark.accent },
  locateBtnText: { color: '#fff', fontWeight: '700', marginLeft: 8 },
  locateBtnTextDark: { color: dark.surface },
  orText: { fontSize: 12, color: '#888', textAlign: 'center', marginBottom: 10 },
  orTextDark: { color: dark.textMuted },
  row: { flexDirection: 'row', gap: 10 },
  field: { flex: 1 },
  label: { fontSize: 12, color: '#555', fontWeight: '600', marginBottom: 4 },
  labelDark: { color: dark.textSecondary },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, fontSize: 14, backgroundColor: '#fff' },
  inputDark: { borderColor: dark.border, backgroundColor: dark.surface, color: dark.textPrimary },
  previewRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  previewText: { marginLeft: 6, fontSize: 13, color: '#555' },
  previewTextDark: { color: dark.textSecondary },
});
