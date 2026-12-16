import { Platform } from 'react-native';

// RN StyleSheet no puede declarar @keyframes ni @media — esto inyecta una
// sola etiqueta <style> en el DOM (solo web, una vez) con las animaciones
// que usan Hero y CategoryTaxonomy. La regla queda envuelta en
// "prefers-reduced-motion: no-preference" para que, por defecto, quien pida
// menos movimiento simplemente no reciba la animación (sin JS extra).
let injected = false;

export function ensureWebKeyframes() {
  if (Platform.OS !== 'web' || injected || typeof document === 'undefined') return;
  injected = true;
  const style = document.createElement('style');
  style.setAttribute('data-pal-jale-keyframes', 'true');
  style.textContent = `
    @media (prefers-reduced-motion: no-preference) {
      @keyframes palJaleDrift {
        from { background-position: 0 0; }
        to { background-position: 400px 400px; }
      }
      .pal-jale-drift { animation: palJaleDrift 36s linear infinite; }
    }
  `;
  document.head.appendChild(style);
}
