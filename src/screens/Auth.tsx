import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';
import { request } from '../lib/api';
import type { Session } from '../lib/session';
import { Button, Field, IconTile, styles } from '../ui/components';
import { Glass } from '../ui/Glass';
import { colors } from '../ui/theme';

export function Auth({ onSession }: { onSession: (session: Session) => void }) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError('');
    try {
      onSession(
        await request<Session>(creating ? '/auth/register' : '/auth/login', {
          method: 'POST',
          body: { email, password, ...(creating && { name }) },
        }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <LinearGradient colors={[colors.cream, colors.taupe, colors.cocoa, colors.espresso]} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1, justifyContent: 'center', padding: 24, gap: 24,
            width: '100%', maxWidth: 440, alignSelf: 'center',
          }}>
          <Glass style={{ padding: 24, gap: 16 }}>
            <IconTile icon="wallet" size={60} />
            <Text style={styles.heading}>MejoraBancos</Text>
            <Text style={styles.muted}>Todos tus bancos y tu presupuesto en un solo lugar.</Text>
            {creating && <Field label="Nombre" value={name} onChangeText={setName} autoComplete="name" />}
            <Field
              label="Correo"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
            />
            <Field
              label="Contraseña (mínimo 8 caracteres)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              onSubmitEditing={submit}
            />
            {!!error && <Text style={styles.error}>{error}</Text>}
            <Button title={creating ? 'Crear cuenta' : 'Entrar'} onPress={submit} busy={busy} />
            <Pressable accessibilityRole="button" onPress={() => { setCreating(!creating); setError(''); }}>
              <Text style={[styles.label, { textAlign: 'center' }]}>
                {creating ? 'Ya tengo cuenta' : 'Crear una cuenta nueva'}
              </Text>
            </Pressable>
          </Glass>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}
