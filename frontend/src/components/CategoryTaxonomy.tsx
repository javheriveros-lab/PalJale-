import React from 'react';
import { View, Text, Image, Pressable, StyleSheet, Platform } from 'react-native';
import { colors, spacing, radii } from '../theme';
import { Category } from '../types/models';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;

type Tile = { label: string; slug: string; image?: any };
type Section = { title: string; category: Category; items: Tile[] };

// Fotos reales de catálogo (no genéricas de IA) para cada subcategoría.
// "Trabajos en Alturas" queda sin foto hasta que el usuario la mande: no se
// inventa un marcador con una imagen que no es la suya.
const img = {
  maquinariaCamiones: require('../../assets/images/categories/maquinaria-camiones.jpg'),
  maquinariaExcavadoras: require('../../assets/images/categories/maquinaria-excavadoras.jpg'),
  maquinariaPlantas: require('../../assets/images/categories/maquinaria-plantas-concreto.jpg'),
  maquinariaTaladradoras: require('../../assets/images/categories/maquinaria-taladradoras-perforadoras.jpg'),
  maquinariaAndamios: require('../../assets/images/categories/maquinaria-andamios.jpg'),
  maquinariaBulldozers: require('../../assets/images/categories/maquinaria-bulldozers.jpg'),
  maquinariaCompactadoras: require('../../assets/images/categories/maquinaria-compactadoras.jpg'),
  herramientasDemolicion: require('../../assets/images/categories/herramientas-demolicion.jpg'),
  herramientasEquipoSeguridad: require('../../assets/images/categories/herramientas-equipo-seguridad.jpg'),
  herramientasElectrica: require('../../assets/images/categories/herramientas-herramienta-electrica.jpg'),
  herramientasMedicion: require('../../assets/images/categories/herramientas-medicion-precision.jpg'),
  herramientasManual: require('../../assets/images/categories/herramientas-herramienta-manual.jpg'),
  materialesPaneles: require('../../assets/images/categories/materiales-paneles-tablarroca.jpg'),
  materialesTubos: require('../../assets/images/categories/materiales-tubos-conexiones.jpg'),
  materialesPisos: require('../../assets/images/categories/materiales-pisos-terminados.jpg'),
  materialesElectricoHidraulico: require('../../assets/images/categories/materiales-electrico-hidraulico.jpg'),
  materialesCementoArenaGrava: require('../../assets/images/categories/materiales-cemento-arena-grava.jpg'),
  materialesLadrilloBloqueMadera: require('../../assets/images/categories/materiales-ladrillo-bloque-madera.jpg'),
  materialesImpermeabilizantes: require('../../assets/images/categories/materiales-impermeabilizantes-pinturas.jpg'),
  personalIngenieros: require('../../assets/images/categories/personal-ingenieros.jpg'),
  personalArquitectos: require('../../assets/images/categories/personal-arquitectos.jpg'),
  personalElectricista: require('../../assets/images/categories/personal-electricista.jpg'),
  personalMaquinistas: require('../../assets/images/categories/personal-maquinistas.jpg'),
  personalSoldadores: require('../../assets/images/categories/personal-soldadores-cerrajeros.jpg'),
  personalAlbaniles: require('../../assets/images/categories/personal-albaniles.jpg'),
  personalCarpinteros: require('../../assets/images/categories/personal-carpinteros.jpg'),
  personalPlomeros: require('../../assets/images/categories/personal-plomeros.jpg'),
  personalAyudanteGeneral: require('../../assets/images/categories/personal-ayudante-general.jpg'),
  personalTrabajosAlturas: require('../../assets/images/categories/personal-trabajos-alturas.jpg'),
};

// Taxonomía replicada de la referencia del usuario. Las subcategorías no
// existen como campo filtrable en el backend, así que cada casilla filtra
// por su categoría real (padre) en vez de simular un filtro que no existe.
const TAXONOMY: Section[] = [
  {
    title: 'Compra o Renta Maquinaria',
    category: 'maquinaria',
    items: [
      { label: 'Camiones', slug: 'camiones', image: img.maquinariaCamiones },
      { label: 'Excavadoras y más', slug: 'excavadoras', image: img.maquinariaExcavadoras },
      { label: 'Plantas de concreto', slug: 'plantas-concreto', image: img.maquinariaPlantas },
      { label: 'Taladradoras y Perforadoras', slug: 'taladradoras-perforadoras', image: img.maquinariaTaladradoras },
      { label: 'Andamios', slug: 'andamios', image: img.maquinariaAndamios },
      { label: 'Bulldozers', slug: 'bulldozers', image: img.maquinariaBulldozers },
      { label: 'Compactadoras', slug: 'compactadoras', image: img.maquinariaCompactadoras },
    ],
  },
  {
    title: 'Compra o Renta Herramientas',
    category: 'herramientas',
    items: [
      { label: 'Demolición', slug: 'demolicion', image: img.herramientasDemolicion },
      { label: 'Equipo de seguridad', slug: 'equipo-seguridad', image: img.herramientasEquipoSeguridad },
      { label: 'Herramienta Eléctrica', slug: 'herramienta-electrica', image: img.herramientasElectrica },
      { label: 'Medición y Precisión', slug: 'medicion-precision', image: img.herramientasMedicion },
      { label: 'Herramienta Manual', slug: 'herramienta-manual', image: img.herramientasManual },
    ],
  },
  {
    title: 'Materiales de construcción',
    category: 'materiales',
    items: [
      { label: 'Paneles y Tablarroca', slug: 'paneles-tablarroca', image: img.materialesPaneles },
      { label: 'Tubos y conexiones', slug: 'tubos-conexiones', image: img.materialesTubos },
      { label: 'Pisos y Terminados', slug: 'pisos-terminados', image: img.materialesPisos },
      { label: 'Material Eléctrico e Hidráulico', slug: 'electrico-hidraulico', image: img.materialesElectricoHidraulico },
      { label: 'Cemento, arena y grava', slug: 'cemento-arena-grava', image: img.materialesCementoArenaGrava },
      { label: 'Ladrillo, bloque y madera', slug: 'ladrillo-bloque-madera', image: img.materialesLadrilloBloqueMadera },
      { label: 'Impermeabilizantes y pinturas', slug: 'impermeabilizantes-pinturas', image: img.materialesImpermeabilizantes },
    ],
  },
  {
    title: 'Personal de construcción',
    category: 'personal',
    items: [
      { label: 'Ingenieros', slug: 'ingenieros', image: img.personalIngenieros },
      { label: 'Arquitectos', slug: 'arquitectos', image: img.personalArquitectos },
      { label: 'Electricista', slug: 'electricista', image: img.personalElectricista },
      { label: 'Maquinistas', slug: 'maquinistas', image: img.personalMaquinistas },
      { label: 'Soldadores y cerrajeros', slug: 'soldadores-cerrajeros', image: img.personalSoldadores },
      { label: 'Albañiles', slug: 'albaniles', image: img.personalAlbaniles },
      { label: 'Carpinteros', slug: 'carpinteros', image: img.personalCarpinteros },
      { label: 'Plomeros', slug: 'plomeros', image: img.personalPlomeros },
      { label: 'Trabajos en Alturas', slug: 'trabajos-alturas', image: img.personalTrabajosAlturas },
      { label: 'Ayudante General', slug: 'ayudante-general', image: img.personalAyudanteGeneral },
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
