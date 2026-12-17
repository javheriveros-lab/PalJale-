import React from 'react';
import { Platform } from 'react-native';
import { Slot } from 'expo-router';
import WebAppShell from '../../src/components/WebAppShell';

// La ficha de producto vive fuera del grupo (tabs), así que sin este layout
// pierde la barra de navegación superior (WebAppShell) que sí envuelve al
// catálogo/mapa/etc. en web. En nativo no hay navbar web que agregar.
export default function ProductLayout() {
  if (Platform.OS === 'web') {
    return (
      <WebAppShell>
        <Slot />
      </WebAppShell>
    );
  }

  return <Slot />;
}
