import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Lock } from 'lucide-react-native';
import TextField from '../../src/components/ui/TextField';
import Button from '../../src/components/ui/Button';
import Logo from '../../src/components/ui/Logo';
import { resetPassword } from '../../src/api/password-reset';
import { colors, spacing, radii, shadows, fonts } from '../../src/theme';

function notify(title: string, message: string) {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { token } = useLocalSearchParams<{ token?: string }>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    setError('');
    if (!token) {
      setError('El enlace no es válido, solicita uno nuevo');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener mínimo 6 caracteres');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }
    try {
      setLoading(true);
      await resetPassword(token, password);
      setDone(true);
    } catch (err: any) {
      const msg = err.message || 'No se pudo restablecer la contraseña';
      setError(msg);
      notify('Error', msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <View style={styles.logoBox}>
          <Logo variant="mark" size={56} />
        </View>
        <Text style={styles.title}>Nueva contraseña</Text>

        {!token && (
          <Text style={styles.errorText}>
            Este enlace no incluye un token válido. Vuelve a solicitar el restablecimiento desde "¿Olvidaste tu contraseña?".
          </Text>
        )}

        {done ? (
          <>
            <Text style={styles.subtitle}>Tu contraseña se actualizó correctamente.</Text>
            <Button title="Ir a iniciar sesión" onPress={() => router.replace('/(auth)/login')} style={styles.submitBtn} />
          </>
        ) : (
          <>
            {!!error && <Text style={styles.errorText}>{error}</Text>}

            <TextField
              label="Contraseña nueva"
              placeholder="Mínimo 6 caracteres"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              leftIcon={<Lock size={18} color={colors.textMuted} />}
            />
            <TextField
              label="Confirmar contraseña"
              placeholder="Repite la contraseña"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              leftIcon={<Lock size={18} color={colors.textMuted} />}
            />

            <Button title="Restablecer contraseña" onPress={handleSubmit} loading={loading} disabled={!token} style={styles.submitBtn} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.xxl, justifyContent: 'center' },
  card: Platform.select({
    web: { maxWidth: 420, width: '100%', alignSelf: 'center', backgroundColor: colors.card, borderRadius: radii.lg, padding: spacing.xxxl, borderWidth: 1, borderColor: colors.border, ...shadows.lg },
    default: {},
  }) as object,
  logoBox: { alignSelf: 'center', marginBottom: spacing.lg, backgroundColor: colors.card, borderRadius: radii.lg, padding: spacing.lg, ...shadows.md },
  title: { fontSize: 22, fontFamily: fonts.displayBold, color: colors.textPrimary, textAlign: 'center', textTransform: 'uppercase' },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.xxl, marginTop: spacing.sm, lineHeight: 20 },
  errorText: { fontSize: 14, color: colors.danger, backgroundColor: colors.dangerBg, borderRadius: radii.md, padding: spacing.md, marginBottom: spacing.lg },
  submitBtn: { marginTop: spacing.sm },
});
