import React from 'react';
import { View, Text, Image, Pressable, StyleSheet, Platform } from 'react-native';
import { colors, spacing, radii } from '../theme';
import { Category } from '../types/models';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;

type Tile = { label: string; slug: string; image?: any };
type Section = { title: string; category: Category; items: Tile[] };

// Solo 4 de las 29 fotos de subcategoría existen por ahora (el resto las
// sube el usuario). Mientras no exista el archivo, la casilla se muestra
// con un marcador neutro en vez de inventar una imagen.
const maquinariaCamiones = require('../../assets/images/categories/maquinaria-camiones.png');
const maquinariaExcavadoras = require('../../assets/images/categories/maquinaria-excavadoras.png');
const maquinariaPlantas = require('../../assets/images/categories/maquinaria-plantas-concreto.png');
const maquinariaTaladradoras = require('../../assets/images/categories/maquinaria-taladradoras-perforadoras.png');

// Taxonomía replicada de la referencia del usuario. Las subcategorías no
// existen como campo filtrable en el backend, así que cada casilla filtra
// por su categoría real (padre) en vez de simular un filtro que no existe.
const TAXONOMY: Section[] = [
  {
    title: 'Compra o Renta Maquinaria',
    category: 'maquinaria',
    items: [
      { label: 'Camiones', slug: 'camiones', image: maquinariaCamiones },
      { label: 'Excavadoras y más', slug: 'excavadoras', image: maquinariaExcavadoras },
      { label: 'Plantas de concreto', slug: 'plantas-concreto', image: maquinariaPlantas },
      { label: 'Taladradoras y Perforadoras', slug: 'taladradoras-perforadoras', image: maquinariaTaladradoras },
      { label: 'Andamios', slug: 'andamios' },
      { label: 'Bulldozers', slug: 'bulldozers' },
      { label: 'Compactadoras', slug: 'compactadoras' },
    ],
  },
  {
    title: 'Compra o Renta Herramientas',
    category: 'herramientas',
    items: [
      { label: 'Demolición', slug: 'demolicion' },
      { label: 'Equipo de seguridad', slug: 'equipo-seguridad' },
      { label: 'Herramienta Eléctrica', slug: 'herramienta-electrica' },
      { label: 'Medición y Precisión', slug: 'medicion-precision' },
      { label: 'Herramienta Manual', slug: 'herramienta-manual' },
    ],
  },
  {
    title: 'Materiales de construcción',
    category: 'materiales',
    items: [
      { label: 'Paneles y Tablarroca', slug: 'paneles-tablarroca' },
      { label: 'Tubos y conexiones', slug: 'tubos-conexiones' },
      { label: 'Pisos y Terminados', slug: 'pisos-terminados' },
      { label: 'Material Eléctrico e Hidráulico', slug: 'electrico-hidraulico' },
      { label: 'Cemento, arena y grava', slug: 'cemento-arena-grava' },
      { label: 'Ladrillo, bloque y madera', slug: 'ladrillo-bloque-madera' },
      { label: 'Impermeabilizantes y pinturas', slug: 'impermeabilizantes-pinturas' },
    ],
  },
  {
    title: 'Personal de construcción',
    category: 'personal',
    items: [
      { label: 'Ingenieros', slug: 'ingenieros' },
      { label: 'Arquitectos', slug: 'arquitectos' },
      { label: 'Electricista', slug: 'electricista' },
      { label: 'Maquinistas', slug: 'maquinistas' },
      { label: 'Soldadores y cerrajeros', slug: 'soldadores-cerrajeros' },
      { label: 'Albañiles', slug: 'albaniles' },
      { label: 'Carpinteros', slug: 'carpinteros' },
      { label: 'Plomeros', slug: 'plomeros' },
      { label: 'Pintores', slug: 'pintores' },
      { label: 'Ayudante General', slug: 'ayudante-general' },
    ],
  },
];

export default function CategoryTaxonomy({ onSelectCategory }: { onSelectCategory: (category: Category) => void }) {
  return (
    <View style={styles.container}>
      {TAXONOMY.map((section) => (
        <View key={section.title} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Pressable
              onPress={() => onSelectCategory(section.category)}
              style={({ hovered }: any) => [styles.seeAll, IS_WEB && hovered && styles.seeAllHovered]}
            >
              <Text style={styles.seeAllText}>Ver todo</Text>
            </Pressable>
          </View>
          <View style={styles.tilesRow}>
            {section.items.map((item) => (
              <Pressable
                key={item.slug}
                onPress={() => onSelectCategory(section.category)}
                style={({ hovered }: any) => [styles.tile, IS_WEB && hovered && styles.tileHovered]}
              >
                <View style={styles.tileImageWrap}>
                  {item.image ? (
                    <Image source={item.image} style={styles.tileImage} resizeMode="cover" />
                  ) : (
                    <View style={styles.tileImagePlaceholder} />
                  )}
                </View>
                <Text style={styles.tileLabel} numberOfLines={2}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: spacing.xl },
  section: { marginBottom: spacing.xl },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: dark.textPrimary, textTransform: 'uppercase', letterSpacing: 0.4 },
  seeAll: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radii.sm },
  seeAllHovered: { backgroundColor: 'rgba(245,241,234,0.08)' },
  seeAllText: { fontSize: 12, fontWeight: '600', color: dark.gold },
  tilesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  tile: { width: 92, alignItems: 'center' },
  tileHovered: { opacity: 0.85 },
  tileImageWrap: {
    width: 84,
    height: 84,
    borderRadius: radii.full,
    overflow: 'hidden',
    backgroundColor: dark.surfaceAlt,
    borderWidth: 1,
    borderColor: dark.border,
    marginBottom: spacing.xs,
  },
  tileImage: { width: '100%', height: '100%' },
  tileImagePlaceholder: { width: '100%', height: '100%', backgroundColor: dark.surfaceAlt },
  tileLabel: { fontSize: 11, fontWeight: '600', color: dark.textSecondary, textAlign: 'center', lineHeight: 14 },
});
