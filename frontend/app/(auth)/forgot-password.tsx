import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Link } from 'expo-router';
import { Mail, ArrowLeft } from 'lucide-react-native';
import TextField from '../../src/components/ui/TextField';
import Button from '../../src/components/ui/Button';
import Logo from '../../src/components/ui/Logo';
import { requestPasswordReset } from '../../src/api/password-reset';
import { colors, spacing, radii, shadows, fonts } from '../../src/theme';

function notify(title: string, message: string) {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    setError('');
    if (!email.trim()) {
      setError('Ingresa tu correo');
      return;
    }
    try {
      setLoading(true);
      await requestPasswordReset(email.trim().toLowerCase());
      setSent(true);
    } catch (err: any) {
      const msg = err.message || 'No se pudo procesar la solicitud';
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
        <Text style={styles.title}>Recuperar contraseña</Text>

        {sent ? (
          <>
            <Text style={styles.subtitle}>
              Si {email.trim()} está registrado, te enviamos un correo con un enlace para restablecer tu contraseña.
              Revisa también la carpeta de spam.
            </Text>
            <Button title="Volver a inicio de sesión" onPress={() => router.replace('/(auth)/login')} style={styles.submitBtn} />
          </>
        ) : (
          <>
            <Text style={styles.subtitle}>Ingresa tu correo y te mandaremos un enlace para restablecerla.</Text>

            {!!error && <Text style={styles.errorText}>{error}</Text>}

            <TextField
              label="Email"
              placeholder="correo@ejemplo.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              leftIcon={<Mail size={18} color={colors.textMuted} />}
            />

            <Button title="Enviar enlace" onPress={handleSubmit} loading={loading} style={styles.submitBtn} />
          </>
        )}

        <Link href="/(auth)/login" asChild>
          <TouchableOpacity style={styles.linkBtn}>
            <ArrowLeft size={14} color={colors.textMuted} />
            <Text style={styles.linkText}>Volver a iniciar sesión</Text>
          </TouchableOpacity>
        </Link>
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
  linkBtn: { marginTop: spacing.xl, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { color: colors.textMuted, fontSize: 14 },
});
