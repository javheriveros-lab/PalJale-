import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Search, FileCheck2, MessageSquareText, Truck } from 'lucide-react-native';
import { colors, spacing, radii, fonts } from '../src/theme';

const dark = colors.dark;

// Los 4 pasos reflejan el flujo real de la app (catálogo/mapa con filtro por
// categoría, ficha de producto con verification_status del proveedor,
// carrito + contrato digital en PDF vía /api/contracts, y coordinación de
// entrega) — nada de plazos o garantías que la plataforma no cumple hoy.
const STEPS = [
  { icon: Search, title: 'Busca tu equipo', body: 'Filtra por categoría (maquinaria, herramientas, personal, transporte o materiales) en el catálogo o cerca de ti en el mapa.' },
  { icon: FileCheck2, title: 'Revisa al proveedor', body: 'Cada ficha muestra precio, calificación y el estado de verificación del proveedor antes de que decidas.' },
  { icon: MessageSquareText, title: 'Confirma tu pedido', body: 'Agrega al carrito o escribe directo al proveedor; al confirmar se genera tu contrato digital.' },
  { icon: Truck, title: 'Coordina la entrega', body: 'Acuerda con el proveedor el punto y la fecha de entrega o recolección de tu equipo.' },
];

export default function ComoFuncionaScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={dark.textPrimary} />
          </Pressable>
          <Text style={styles.title}>Cómo funciona Pal Jale</Text>
        </View>
        <Text style={styles.intro}>
          Un marketplace para rentar, comprar o contratar maquinaria, herramientas, transporte, materiales y personal
          verificado para tu obra.
        </Text>
        {STEPS.map(({ icon: Icon, title, body }, i) => (
          <View key={title} style={styles.step}>
            <View style={styles.stepIcon}><Icon size={20} color={dark.accent} /></View>
            <View style={styles.stepBody}>
              <Text style={styles.stepTitle}>{i + 1}. {title}</Text>
              <Text style={styles.stepText}>{body}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: dark.bg },
  scroll: { padding: spacing.xl, maxWidth: 720, width: '100%', alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  backBtn: { padding: spacing.xs },
  title: { fontSize: 22, fontFamily: fonts.displayBold, color: dark.textPrimary },
  intro: { fontSize: 14.5, color: dark.textSecondary, lineHeight: 22, marginBottom: spacing.xl },
  step: { flexDirection: 'row', gap: spacing.md, backgroundColor: dark.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: dark.border, padding: spacing.lg, marginBottom: spacing.md },
  stepIcon: { width: 40, height: 40, borderRadius: radii.md, backgroundColor: dark.accentSoft, alignItems: 'center', justifyContent: 'center' },
  stepBody: { flex: 1 },
  stepTitle: { fontSize: 14.5, fontWeight: '700', color: dark.textPrimary, marginBottom: 4 },
  stepText: { fontSize: 13, color: dark.textSecondary, lineHeight: 19 },
});
