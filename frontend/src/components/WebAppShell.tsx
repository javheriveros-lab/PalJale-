import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { MapPin, ClipboardList, User, ShoppingCart, LogIn, Search, Plus } from 'lucide-react-native';
import { colors, spacing, radii, shadows, fonts } from '../theme';
import { useAuth } from '../contexts/AuthContext';
import { useSearch } from '../contexts/SearchContext';
import Logo from './ui/Logo';

// Links públicos de texto (sin ícono) — "Mapa Interactivo" es la búsqueda
// geolocalizada real (/map), "Cómo Funciona" explica el flujo real de la
// app y "Para Proveedores" lleva al panel real de proveedor (/provider).
// Publicar es un botón aparte (va directo al formulario /provider/new) para
// no repetir la misma intención dos veces en la barra.
const PUBLIC_LINKS = [
  { href: '/map', label: 'Mapa Interactivo', match: ['/map'] },
  { href: '/como-funciona', label: 'Cómo Funciona', match: ['/como-funciona'] },
  { href: '/provider', label: 'Para Proveedores', match: ['/provider'] },
] as const;

const SESSION_NAV_ITEMS = [
  { href: '/cart', label: 'Carrito', icon: ShoppingCart, match: ['/cart'] },
  { href: '/orders', label: 'Órdenes', icon: ClipboardList, match: ['/orders'] },
  { href: '/profile', label: 'Perfil', icon: User, match: ['/profile'] },
] as const;

export default function WebAppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const { q, setQ, inputRef } = useSearch();
  const [searchFocused, setSearchFocused] = useState(false);
  const isHome = pathname === '/' || pathname === '/index' || pathname === '/(tabs)';

  function submitSearch() {
    if (!isHome) router.push('/');
  }

  return (
    <View style={styles.root}>
      <View style={styles.navbar}>
        <View style={styles.navInner}>
          <Pressable
            style={({ pressed }: any) => [styles.brand, pressed && styles.brandPressed]}
            onPress={() => router.push('/')}
          >
            <Logo variant="mark" size={32} />
            <View style={styles.brandTextWrap}>
              <Text style={styles.brandText}>Pal Jale</Text>
              <Text style={styles.brandSub}>APP · MARKETPLACE</Text>
            </View>
          </Pressable>
          <View style={[styles.navSearchBox, searchFocused && styles.navSearchBoxFocused]}>
            <Search size={16} color={searchFocused ? colors.dark.accent : '#a8a29e'} />
            <TextInput
              ref={inputRef}
              style={styles.navSearchInput as any}
              placeholder="Buscar maquinaria, transporte, operadores..."
              placeholderTextColor="#78716c"
              value={q}
              onChangeText={setQ}
              onSubmitEditing={submitSearch}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              returnKeyType="search"
            />
            {/* Botón de búsqueda explícito y clicable — antes el ícono era
                solo decorativo y la única forma de buscar era Enter. */}
            <Pressable
              onPress={submitSearch}
              style={({ hovered, pressed }: any) => [
                styles.searchBtn,
                hovered && styles.searchBtnHovered,
                pressed && styles.searchBtnPressed,
              ]}
            >
              <Search size={14} color={colors.dark.surface} />
            </Pressable>
          </View>
          {/* Zona de cobertura real (no es un selector funcional: la app no
              filtra por zona hoy, así que no se le pone flecha de dropdown
              que prometa una interacción que no existe). */}
          <View style={styles.zoneBadge}>
            <MapPin size={13} color={dark.textSecondary} />
            <Text style={styles.zoneText}>CDMX · EdoMéx · Bajío</Text>
          </View>
          <View style={styles.links}>
            {PUBLIC_LINKS.map((item) => {
              const active = (item.match as readonly string[]).includes(pathname);
              return (
                <Pressable
                  key={item.href}
                  style={({ hovered, pressed }: any) => [
                    styles.link,
                    active && styles.linkActive,
                    hovered && !active && styles.linkHovered,
                    pressed && styles.linkPressed,
                  ]}
                  onPress={() => router.push(item.href as any)}
                >
                  <Text style={[styles.linkText, active && styles.linkTextActive]}>{item.label}</Text>
                </Pressable>
              );
            })}
            {user && SESSION_NAV_ITEMS.map((item) => {
              const active = (item.match as readonly string[]).includes(pathname);
              const Icon = item.icon;
              return (
                <Pressable
                  key={item.href}
                  style={({ hovered, pressed }: any) => [
                    styles.link,
                    active && styles.linkActive,
                    hovered && !active && styles.linkHovered,
                    pressed && styles.linkPressed,
                  ]}
                  onPress={() => router.push(item.href as any)}
                >
                  <Icon size={17} color={active ? colors.dark.accent : '#a8a29e'} />
                  <Text style={[styles.linkText, active && styles.linkTextActive]}>{item.label}</Text>
                </Pressable>
              );
            })}
            <Pressable
              style={({ hovered, pressed }: any) => [
                styles.publishBtn,
                hovered && styles.publishBtnHovered,
                pressed && styles.publishBtnPressed,
              ]}
              onPress={() => router.push('/provider/new' as any)}
            >
              <Plus size={16} color={colors.dark.surface} />
              <Text style={styles.publishBtnText}>Publicar Equipo</Text>
            </Pressable>
            {!user && (
              <Pressable
                style={({ hovered, pressed }: any) => [
                  styles.loginBtn,
                  hovered && styles.loginBtnHovered,
                  pressed && styles.loginBtnPressed,
                ]}
                onPress={() => router.push('/(auth)/login')}
              >
                <LogIn size={16} color={dark.textSecondary} />
                <Text style={styles.loginBtnText}>Iniciar sesión</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
      <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
        {children}
      </ScrollView>
    </View>
  );
}

const dark = colors.dark;

const styles = StyleSheet.create({
  // overflowX: 'hidden' es el resguardo del truco "full-bleed" del Hero
  // (width:100vw + margin calc(50% - 50vw)): en navegadores donde 100vw
  // incluye el ancho de la barra de scroll, ese cálculo se pasa por unos
  // px y puede generar una franja/scroll horizontal fantasma — este
  // overflow lo recorta sin afectar el resto del layout.
  // El lienzo del shell es oscuro (no colors.bg, el tono claro de las
  // pantallas internas como carrito/perfil): la navbar siempre es oscura,
  // y en monitores anchos el contenido centrado (maxWidth 1280) deja ver
  // este fondo a los lados — con colors.bg ahí se veían franjas blancas
  // "duras" junto al catálogo oscuro. Las pantallas con tema claro siguen
  // viéndose bien porque ya traen su propio fondo claro en su contenedor.
  root: { flex: 1, backgroundColor: colors.dark.bg, overflowX: 'hidden' } as any,
  // Barra oscura de alto contraste en vez del navbar blanco genérico —
  // más cercana a una señalética de obra que a una plantilla de SaaS.
  // La sombra hacia abajo la separa del contenido como una barra flotante
  // (profundidad real, no solo un borde de color).
  navbar: {
    backgroundColor: colors.dark.surface,
    borderBottomWidth: 3,
    borderBottomColor: colors.dark.accent,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 12,
    zIndex: 10,
  } as any,
  navInner: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 1280,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.md,
    transitionProperty: 'opacity',
    transitionDuration: '120ms',
  } as any,
  brandPressed: { opacity: 0.75 } as any,
  brandTextWrap: { marginLeft: spacing.sm },
  brandText: { fontSize: 18, fontFamily: fonts.displayBold, letterSpacing: 0.5, color: colors.white, textTransform: 'uppercase', lineHeight: 20 },
  brandSub: { fontSize: 9, fontWeight: '700', letterSpacing: 1, color: dark.accent },
  // Buscador central — crece hasta un tope para no chocar con los links,
  // que quedan fijos a la derecha.
  navSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    flexShrink: 1,
    maxWidth: 420,
    backgroundColor: 'rgba(245,241,234,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245,241,234,0.14)',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    height: 38,
    transitionProperty: 'border-color, box-shadow',
    transitionDuration: '150ms',
  } as any,
  // Reemplaza el outline nativo que quitamos en el input (ve abajo) por un
  // halo propio — quitar el foco sin sustituto rompe la navegación por
  // teclado.
  navSearchBoxFocused: {
    borderColor: colors.dark.accent,
    shadowColor: colors.dark.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 2,
  } as any,
  navSearchInput: { flex: 1, marginLeft: spacing.sm, fontSize: 14, color: colors.white, outlineStyle: 'none' } as any,
  searchBtn: {
    width: 26,
    height: 26,
    borderRadius: radii.sm,
    backgroundColor: colors.dark.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
    transitionProperty: 'opacity, transform',
    transitionDuration: '150ms',
  } as any,
  // No oscurece a accentDark: el ícono es colors.dark.surface fijo y
  // pierde contraste contra ese naranja más oscuro.
  searchBtnHovered: { opacity: 0.85 },
  searchBtnPressed: { transform: [{ scale: 0.92 }] } as any,
  zoneBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: spacing.sm },
  zoneText: { fontSize: 12, fontWeight: '600', color: dark.textSecondary },
  links: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginLeft: 'auto' },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    transitionProperty: 'background-color, border-color',
    transitionDuration: '150ms',
  } as any,
  linkActive: { borderBottomColor: colors.dark.accent },
  linkHovered: { backgroundColor: 'rgba(255,255,255,0.06)' },
  linkPressed: { opacity: 0.7 } as any,
  linkText: { fontSize: 13.5, fontWeight: '600', color: '#a8a29e' },
  linkTextActive: { color: colors.white },
  publishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dark.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    marginLeft: spacing.sm,
    gap: spacing.xs,
    transitionProperty: 'opacity, transform',
    transitionDuration: '150ms',
    ...shadows.sm,
  } as any,
  // No oscurece a accentDark: el texto/ícono es colors.dark.surface fijo y
  // pierde contraste contra ese naranja más oscuro.
  publishBtnHovered: { opacity: 0.9, transform: [{ translateY: -1 }] },
  publishBtnPressed: { transform: [{ scale: 0.97 }] } as any,
  publishBtnText: { fontSize: 13.5, fontWeight: '700', color: colors.dark.surface },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    transitionProperty: 'opacity',
    transitionDuration: '150ms',
  } as any,
  loginBtnHovered: { opacity: 0.75 },
  loginBtnPressed: { opacity: 0.55 } as any,
  loginBtnText: { fontSize: 13.5, fontWeight: '700', color: dark.textSecondary },
  content: { flex: 1 },
  contentInner: { maxWidth: 1280, width: '100%', alignSelf: 'center', paddingVertical: spacing.xxl },
});
