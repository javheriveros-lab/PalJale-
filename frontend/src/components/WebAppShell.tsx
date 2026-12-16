import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Home, MapPin, ClipboardList, User, ShoppingCart, LogIn, Search } from 'lucide-react-native';
import { colors, spacing, radii, shadows, fonts } from '../theme';
import { useAuth } from '../contexts/AuthContext';
import { useSearch } from '../contexts/SearchContext';
import Logo from './ui/Logo';

const PUBLIC_NAV_ITEMS = [
  { href: '/', label: 'Catálogo', icon: Home, match: ['/', '/index'] },
  { href: '/map', label: 'Mapa', icon: MapPin, match: ['/map'] },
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
  const isHome = pathname === '/' || pathname === '/index' || pathname === '/(tabs)';

  function submitSearch() {
    if (!isHome) router.push('/');
  }

  // Catálogo y Mapa son navegación pública; Carrito/Órdenes/Perfil solo
  // tienen sentido con sesión, así que a un visitante sin cuenta se le
  // muestra un botón de "Iniciar sesión" en su lugar en vez de enlaces
  // que lo mandarían a login de todos modos.
  const navItems = user ? [...PUBLIC_NAV_ITEMS, ...SESSION_NAV_ITEMS] : PUBLIC_NAV_ITEMS;

  return (
    <View style={styles.root}>
      <View style={styles.navbar}>
        <View style={styles.navInner}>
          <Pressable style={styles.brand} onPress={() => router.push('/')}>
            <Logo variant="mark" size={32} />
            <Text style={styles.brandText}>Pal Jale</Text>
          </Pressable>
          <View style={styles.navSearchBox}>
            <Search size={16} color="#a8a29e" />
            <TextInput
              ref={inputRef}
              style={styles.navSearchInput as any}
              placeholder="Buscar equipos..."
              placeholderTextColor="#78716c"
              value={q}
              onChangeText={setQ}
              onSubmitEditing={submitSearch}
              returnKeyType="search"
            />
          </View>
          <View style={styles.links}>
            {navItems.map((item) => {
              const active = (item.match as readonly string[]).includes(pathname);
              const Icon = item.icon;
              return (
                <Pressable
                  key={item.href}
                  style={({ hovered }: any) => [styles.link, active && styles.linkActive, hovered && !active && styles.linkHovered]}
                  onPress={() => router.push(item.href as any)}
                >
                  <Icon size={17} color={active ? colors.dark.gold : '#a8a29e'} />
                  <Text style={[styles.linkText, active && styles.linkTextActive]}>{item.label}</Text>
                </Pressable>
              );
            })}
            {!user && (
              <Pressable
                style={({ hovered }: any) => [styles.loginBtn, hovered && styles.loginBtnHovered]}
                onPress={() => router.push('/(auth)/login')}
              >
                <LogIn size={16} color={colors.dark.bg} />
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

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  // Barra oscura de alto contraste en vez del navbar blanco genérico —
  // más cercana a una señalética de obra que a una plantilla de SaaS.
  navbar: { backgroundColor: colors.dark.bg, borderBottomWidth: 3, borderBottomColor: colors.dark.gold },
  navInner: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
  },
  brand: { flexDirection: 'row', alignItems: 'center', marginRight: spacing.xxl },
  brandText: { marginLeft: spacing.sm, fontSize: 19, fontFamily: fonts.displayBold, letterSpacing: 0.5, color: colors.white, textTransform: 'uppercase' },
  // Buscador pegado a la derecha del logo (pedido explícito del usuario, en
  // vez de la caja blanca flotante que había debajo del hero) — crece hasta
  // un tope para no chocar con los links, que quedan fijos a la derecha.
  navSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    flexShrink: 1,
    maxWidth: 360,
    backgroundColor: 'rgba(245,241,234,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245,241,234,0.14)',
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    height: 38,
  },
  navSearchInput: { flex: 1, marginLeft: spacing.sm, fontSize: 14, color: colors.white, outlineStyle: 'none' } as any,
  links: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginLeft: 'auto', paddingLeft: spacing.lg },
  link: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radii.sm, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  linkActive: { borderBottomColor: colors.dark.gold },
  linkHovered: { backgroundColor: 'rgba(255,255,255,0.06)' },
  linkText: { marginLeft: spacing.sm, fontSize: 14, fontWeight: '600', color: '#a8a29e' },
  linkTextActive: { color: colors.white },
  loginBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.dark.gold, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radii.md, marginLeft: spacing.sm, ...shadows.sm },
  loginBtnHovered: { backgroundColor: colors.dark.goldDark },
  loginBtnText: { marginLeft: spacing.sm, fontSize: 14, fontWeight: '700', color: colors.dark.bg },
  content: { flex: 1 },
  contentInner: { maxWidth: 1120, width: '100%', alignSelf: 'center', paddingVertical: spacing.xxl },
});
