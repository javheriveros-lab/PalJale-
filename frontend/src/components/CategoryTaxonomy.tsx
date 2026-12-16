import React, { useEffect, useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet, Platform, Animated, Easing, useWindowDimensions } from 'react-native';
import { colors, spacing, radii } from '../theme';
import { Category } from '../types/models';

const IS_WEB = Platform.OS === 'web';
const dark = colors.dark;

type Tile = { label: string; slug: string; image?: any };
type Section = { title: string; category: Category; desktopColumns: number; items: Tile[] };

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

// Taxonomía y orden replicados tal cual de la referencia del usuario:
// mismas 4 secciones, mismo número de columnas por fila (4 / 3 / 4 / 5) para
// que el acomodo de cuadros coincida con su imagen. Las subcategorías no
// existen como campo filtrable en el backend, así que cada casilla filtra
// por su categoría real (padre) en vez de simular un filtro que no existe.
const TAXONOMY: Section[] = [
  {
    title: 'Compra o Renta Maquinaria',
    category: 'maquinaria',
    desktopColumns: 4,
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
    desktopColumns: 3,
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
    desktopColumns: 4,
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
    desktopColumns: 5,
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

// Mismo número de columnas de escritorio que la referencia, pero reduce en
// pantallas angostas en vez de forzar columnas que no caben.
function useColumns(desktopColumns: number) {
  const { width } = useWindowDimensions();
  if (!IS_WEB) return 2;
  if (width < 480) return 2;
  if (width < 760) return 3;
  return desktopColumns;
}

function TaxonomySection({
  section,
  index,
  onSelectCategory,
}: {
  section: Section;
  index: number;
  onSelectCategory: (category: Category) => void;
}) {
  const columns = useColumns(section.desktopColumns);
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 420,
      delay: index * 90,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [fade, index]);

  return (
    <Animated.View
      style={[
        styles.section,
        {
          opacity: fade,
          transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
        },
      ]}
    >
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <View style={styles.sectionAccent} />
          <Text style={styles.sectionTitle}>{section.title}</Text>
        </View>
        <Pressable
          onPress={() => onSelectCategory(section.category)}
          style={({ hovered, pressed }: any) => [
            styles.seeAll,
            IS_WEB && hovered && styles.seeAllHovered,
            pressed && styles.seeAllPressed,
          ]}
        >
          <Text style={styles.seeAllText}>Ver todo</Text>
        </Pressable>
      </View>
      <View style={styles.tilesRow}>
        {section.items.map((item) => (
          <Pressable
            key={item.slug}
            onPress={() => onSelectCategory(section.category)}
            style={({ hovered, pressed }: any) => [
              styles.tile,
              { flexBasis: `${100 / columns}%` },
              IS_WEB && hovered && styles.tileHovered,
              IS_WEB && pressed && styles.tilePressed,
            ]}
          >
            {({ hovered }: any) => (
              <>
                <View style={[styles.tilePhotoWrap, IS_WEB && hovered && styles.tilePhotoWrapHovered]}>
                  {item.image ? (
                    <Image source={item.image} style={styles.tilePhoto} resizeMode="cover" />
                  ) : (
                    <View style={styles.tilePhotoPlaceholder} />
                  )}
                </View>
                <Text style={styles.tileLabel} numberOfLines={2}>{item.label}</Text>
              </>
            )}
          </Pressable>
        ))}
      </View>
    </Animated.View>
  );
}

export default function CategoryTaxonomy({ onSelectCategory }: { onSelectCategory: (category: Category) => void }) {
  return (
    <View style={styles.container}>
      {TAXONOMY.map((section, index) => (
        <TaxonomySection key={section.title} section={section} index={index} onSelectCategory={onSelectCategory} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: spacing.xl },
  section: { marginBottom: spacing.xxl },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sectionAccent: { width: 4, height: 18, borderRadius: 2, backgroundColor: dark.gold },
  // El título cae directo sobre el lienzo de arcilla (sin tarjeta oscura
  // debajo), así que usa el texto oscuro, no el crema de las superficies.
  sectionTitle: { fontSize: 15, fontWeight: '700', color: dark.textOnLight, textTransform: 'uppercase', letterSpacing: 0.4 },
  // Píldora oscura (no texto suelto) para que el oro de "Ver todo" se lea
  // con el mismo contraste alto que tenía sobre el fondo negro anterior —
  // oro directo sobre la arcilla clara no pasa 4.5:1.
  seeAll: {
    backgroundColor: dark.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.sm,
    transitionProperty: 'background-color',
    transitionDuration: '150ms',
  } as any,
  seeAllHovered: { backgroundColor: dark.surfaceAlt },
  seeAllPressed: { opacity: 0.7 } as any,
  seeAllText: { fontSize: 12, fontWeight: '600', color: dark.gold },
  tilesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.lg,
    columnGap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  // Tarjetas rectangulares con foto arriba y etiqueta debajo, como en la
  // referencia (no avatares circulares) — misma proporción en todas las
  // secciones para que las filas queden parejas.
  tile: {
    paddingHorizontal: 0,
    transitionProperty: 'transform',
    transitionDuration: '180ms',
    transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
  } as any,
  tileHovered: { transform: [{ translateY: -4 }] } as any,
  // Feedback de press independiente del hover: domina sobre el lift al
  // soltar el botón del mouse para que se sienta que la tarjeta responde.
  tilePressed: { transform: [{ scale: 0.97 }] } as any,
  tilePhotoWrap: {
    aspectRatio: 4 / 3,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: dark.surfaceAlt,
    borderWidth: 1,
    borderColor: dark.borderOnLight,
    marginBottom: spacing.sm,
    transitionProperty: 'border-color, box-shadow',
    transitionDuration: '180ms',
  } as any,
  // Sombra real (offset + blur), no solo cambio de borde, para dar
  // profundidad perceptible al pasar el mouse sobre la foto.
  tilePhotoWrapHovered: {
    borderColor: dark.gold,
    shadowColor: dark.gold,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 6,
  } as any,
  tilePhoto: { width: '100%', height: '100%' },
  tilePhotoPlaceholder: { width: '100%', height: '100%', backgroundColor: dark.surfaceAlt },
  tileLabel: { fontSize: 12.5, fontWeight: '600', color: dark.textOnLightMuted, textAlign: 'center', lineHeight: 16, paddingHorizontal: spacing.xs },
});
