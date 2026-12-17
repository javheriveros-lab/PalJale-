import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, Alert, ActivityIndicator, Platform, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiClient } from '../../src/api/client';
import { calculateDeliveryFee } from '../../src/api/products';
import MapPicker from '../../src/components/MapPicker';
import RouteMap from '../../src/components/RouteMap';
import Button from '../../src/components/ui/Button';
import { Product, User } from '../../src/types/models';
import { Star, Truck, ShieldCheck } from 'lucide-react-native';
import { colors, spacing, radii, shadows, fonts } from '../../src/theme';

const IS_WEB = Platform.OS === 'web';
// La ficha de producto se unifica con el tema oscuro del resto de la app en
// web (catálogo, hero, navbar); en nativo sigue con el tema claro de
// siempre (sin cambios de comportamiento ni de datos, solo de paleta).
const dark = colors.dark;
const useDarkTheme = IS_WEB;
const palette = useDarkTheme
  ? {
      bg: dark.bg,
      surface: dark.surface,
      surfaceAlt: dark.surfaceAlt,
      border: dark.border,
      textPrimary: dark.textPrimary,
      textSecondary: dark.textSecondary,
      textMuted: dark.textMuted,
      accent: dark.accent,
      dangerBg: 'rgba(220,38,38,0.16)',
      dangerText: '#fca5a5',
    }
  : {
      bg: colors.bg,
      surface: colors.card,
      surfaceAlt: colors.cardMuted,
      border: colors.border,
      textPrimary: colors.textPrimary,
      textSecondary: colors.textSecondary,
      textMuted: colors.textMuted,
      accent: colors.primary,
      dangerBg: colors.dangerBg,
      dangerText: colors.danger,
    };

function notify(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  // Antes la columna lado a lado dependía solo de Platform.OS==='web', así
  // que un navegador móvil (mismo ancho que la app nativa) también recibía
  // el layout de dos columnas y se apretaba. Mismo umbral que Hero.tsx
  // (900px) para que "desktop" signifique lo mismo en toda la app.
  const { width } = useWindowDimensions();
  const isDesktop = IS_WEB && width >= 900;
  const [product, setProduct] = useState<Product | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deliveryLat, setDeliveryLat] = useState<number | null>(null);
  const [deliveryLng, setDeliveryLng] = useState<number | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [distance, setDistance] = useState(0);
  const [creating, setCreating] = useState(false);

  async function loadData() {
    try {
      const p = await apiClient(`/api/products/${id}`);
      setProduct(p);
    } catch (err: any) {
      notify('Error', err.message || 'No se pudo cargar el producto');
      console.error('Error al cargar producto:', err);
    } finally {
      setLoading(false);
    }
    // El visitante puede no tener sesión — eso es válido (puede ver el
    // producto sin cuenta), así que esta llamada va separada y su error
    // (401) se ignora en silencio en vez de bloquear la página completa.
    try {
      const me = await apiClient('/api/auth/me');
      setUser(me);
    } catch {
      setUser(null);
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps -- loadData se redefine cada render; solo debe correr cuando cambia `id`
  useEffect(() => { loadData(); }, [id]);

  async function handleLocationSelect(lat: number, lng: number, address: string) {
    setDeliveryLat(lat); setDeliveryLng(lng); setDeliveryAddress(address);
    if (!product?.lat || !product?.lng) return;
    const R = 6371; const toRad = (x: number) => (x * Math.PI) / 180;
    const dLat = toRad(lat - product.lat); const dLng = toRad(lng - product.lng);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(product.lat)) * Math.cos(toRad(lat)) * Math.sin(dLng / 2) ** 2;
    const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    setDistance(parseFloat(dist.toFixed(2))); setDeliveryFee(parseFloat((150 + dist * 12).toFixed(2)));
  }

  async function handleOrder() {
    if (!product) return;
    setError('');
    if (!user) {
      notify('Inicia sesión', 'Crea una cuenta o inicia sesión para solicitar este producto.');
      router.push('/(auth)/login');
      return;
    }
    if (user.verification_status !== 'verificado') {
      notify('Verificación requerida', 'Completa tu verificación de identidad antes de solicitar.');
      router.push('/(auth)/verify');
      return;
    }
    if (!deliveryLat || !deliveryLng) {
      setError('Selecciona la ubicación de entrega en el mapa antes de continuar.');
      notify('Ubicación requerida', 'Selecciona la ubicación de entrega en el mapa.');
      return;
    }
    try {
      setCreating(true);
      const order = await apiClient('/api/orders', { method: 'POST', body: JSON.stringify({ product_id: id, delivery_method: 'dropoff', delivery_address: deliveryAddress, delivery_lat: deliveryLat, delivery_lng: deliveryLng }) });
      await calculateDeliveryFee(order.id, deliveryLat, deliveryLng);
      const checkout = await apiClient('/api/payments/checkout-session', { method: 'POST', body: JSON.stringify({ order_id: order.id }) });
      if (checkout.url) router.push(checkout.url as any);
    } catch (err: any) {
      const msg = err.message || 'No se pudo crear la solicitud';
      setError(msg);
      notify('Error', msg);
      console.error('Error al crear orden:', err);
    } finally {
      setCreating(false);
    }
  }

  if (loading || !product) return <View style={styles.center}><ActivityIndicator size="large" color={palette.accent} /></View>;

  const media = (
    <View style={styles.mediaCol}>
      {product.image_url ? (
        <Image source={{ uri: product.image_url }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]} />
      )}
      <Text style={styles.desc}>{product.description}</Text>
      {product.lat && product.lng && (
        <RouteMap providerLat={product.lat} providerLng={product.lng} deliveryLat={deliveryLat || product.lat} deliveryLng={deliveryLng || product.lng} />
      )}
      <Text style={styles.sectionTitle}>Ubicación de tu obra / entrega</Text>
      <MapPicker
        onLocationSelect={handleLocationSelect}
        initialLat={deliveryLat || undefined}
        initialLng={deliveryLng || undefined}
        variant={useDarkTheme ? 'dark' : 'light'}
      />
      {deliveryAddress ? <Text style={styles.address}>{deliveryAddress}</Text> : null}
    </View>
  );

  const buyBox = (
    <View style={styles.buyBox}>
      <View style={styles.badgeRow}>
        <View style={styles.typePill}><Text style={styles.typePillText}>{product.transaction_type}</Text></View>
        <Text style={styles.category}>{product.category}</Text>
      </View>
      <Text style={styles.title}>{product.title}</Text>
      {product.rating > 0 && (
        <View style={styles.ratingRow}>
          <Star size={15} color={colors.warning} fill={colors.warning} />
          <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
        </View>
      )}
      <Text style={styles.price}>${product.price_mxn.toLocaleString()} MXN</Text>
      {!!product.deposit_mxn && (
        <View style={styles.infoRow}>
          <ShieldCheck size={16} color={palette.textMuted} />
          <Text style={styles.infoText}>Incluye depósito reembolsable de ${product.deposit_mxn.toLocaleString()} MXN</Text>
        </View>
      )}
      {distance > 0 && (
        <View style={styles.infoRow}>
          <Truck size={16} color={palette.textMuted} />
          <Text style={styles.infoText}>Flete estimado ${deliveryFee.toLocaleString()} MXN ({distance} km)</Text>
        </View>
      )}
      {!!error && <Text style={styles.errorText}>{error}</Text>}
      {/* En mobile el botón vive en la barra fija de abajo (zona del
          pulgar), no aquí — tenerlo en los dos lados sería un CTA
          duplicado con la misma intención. */}
      {isDesktop && <Button title="Solicitar y pagar" onPress={handleOrder} loading={creating} style={styles.orderBtn} />}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={[styles.scroll, !isDesktop && styles.scrollMobile]}>
        {isDesktop ? (
          <View style={styles.webLayout}>
            {media}
            {buyBox}
          </View>
        ) : (
          <>
            {buyBox}
            {media}
          </>
        )}
      </ScrollView>
      {/* Barra fija de precio + acción, siempre alcanzable con el pulgar
          sin importar cuánto se haya desplazado por la ficha (fotos, mapa,
          descripción) — el precio y el botón ya no dependen de volver a
          subir hasta la tarjeta de compra. */}
      {!isDesktop && (
        <View style={styles.mobileBar}>
          <View>
            <Text style={styles.mobileBarLabel}>{product.transaction_type === 'renta' ? 'Renta' : 'Precio'}</Text>
            <Text style={styles.mobileBarPrice}>${product.price_mxn.toLocaleString()} MXN</Text>
          </View>
          <Button title="Solicitar y pagar" onPress={handleOrder} loading={creating} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: palette.bg },
  scroll: { paddingBottom: spacing.xxxl * 2 },
  // Espacio extra al fondo del scroll para que la barra fija de precio +
  // acción nunca tape el último contenido (mapa de entrega, dirección).
  scrollMobile: { paddingBottom: spacing.xxxl * 3 },
  webLayout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xxl,
    maxWidth: 1000,
    width: '100%',
    alignSelf: 'center',
    padding: spacing.xxl,
  },
  mediaCol: { flex: 1.4, minWidth: 0 },
  image: { width: '100%', height: 320, borderRadius: radii.lg, backgroundColor: palette.surfaceAlt },
  imagePlaceholder: {},
  desc: { fontSize: 14, color: palette.textSecondary, marginTop: spacing.lg, lineHeight: 21 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: palette.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm },
  address: { fontSize: 13, color: palette.textMuted, marginTop: spacing.sm },
  buyBox: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.xl,
    width: '100%',
    maxWidth: IS_WEB ? 320 : undefined,
    marginHorizontal: IS_WEB ? 0 : spacing.lg,
    marginTop: IS_WEB ? 0 : spacing.lg,
    ...(useDarkTheme ? null : shadows.sm),
  },
  badgeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  typePill: {
    backgroundColor: useDarkTheme ? dark.accentSoft : colors.primarySoft,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginRight: spacing.sm,
  },
  typePillText: { fontSize: 10, fontWeight: '700', color: palette.accent, textTransform: 'uppercase', letterSpacing: 0.3 },
  category: { fontSize: 12, color: palette.textMuted, textTransform: 'capitalize' },
  title: { fontSize: 20, fontFamily: fonts.displaySemiBold, color: palette.textPrimary, lineHeight: 25 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.xs },
  ratingText: { fontSize: 13, fontWeight: '600', color: palette.textSecondary },
  price: { fontSize: 30, fontFamily: fonts.displayBold, color: palette.textPrimary, marginTop: spacing.md },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, gap: spacing.sm },
  infoText: { fontSize: 13, color: palette.textMuted, flex: 1, lineHeight: 18 },
  errorText: { fontSize: 13, color: palette.dangerText, backgroundColor: palette.dangerBg, borderRadius: radii.md, padding: spacing.sm, marginTop: spacing.lg },
  orderBtn: { marginTop: spacing.xl },
  mobileBar: {
    // 'fixed' (solo web) ancla a la ventana real del navegador — con
    // 'absolute' quedaría anclado al alto del contenido dentro del
    // ScrollView de WebAppShell (que envuelve esta pantalla para mostrar
    // la barra superior) en vez de pegarse al fondo visible de la pantalla.
    position: (IS_WEB ? 'fixed' : 'absolute') as any,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...(useDarkTheme ? null : shadows.md),
  },
  mobileBarLabel: { fontSize: 11, fontWeight: '600', color: palette.textMuted, textTransform: 'uppercase', letterSpacing: 0.3 },
  mobileBarPrice: { fontSize: 20, fontFamily: fonts.displayBold, color: palette.textPrimary },
});
