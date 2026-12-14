import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import Button from './ui/Button';
import { colors, spacing, radii, shadows, fonts } from '../theme';

interface Props {
  children: React.ReactNode;
}

interface State {
  error: Error | null;
}

// Un error de render no capturado en cualquier pantalla deja la app en
// blanco sin ninguna explicación para el usuario. React solo soporta esto
// con un class component (no existe un hook equivalente a
// componentDidCatch/getDerivedStateFromError).
export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Error no capturado en la UI:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ error: null });
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.error) {
      return (
        <View style={styles.container}>
          <View style={styles.card}>
            <AlertTriangle size={40} color={colors.danger} />
            <Text style={styles.title}>Algo salió mal</Text>
            <Text style={styles.message}>
              Ocurrió un error inesperado. Intenta de nuevo; si el problema persiste, cierra y vuelve a abrir la app.
            </Text>
            <Button title="Reintentar" onPress={this.handleReset} style={styles.btn} />
          </View>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  card: {
    maxWidth: 420, width: '100%', alignItems: 'center',
    backgroundColor: colors.card, borderRadius: radii.lg, padding: spacing.xxxl,
    borderWidth: 1, borderColor: colors.border, ...shadows.lg,
  },
  title: { fontSize: 20, fontFamily: fonts.displayBold, color: colors.textPrimary, marginTop: spacing.md, textTransform: 'uppercase' },
  message: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing.xl, lineHeight: 20 },
  btn: { alignSelf: 'stretch' },
});
