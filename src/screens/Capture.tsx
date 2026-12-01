import { useEffect, useState } from 'react';
import { AppState, Platform, Text, View } from 'react-native';
import NotificationCapture from '../../modules/notification-capture';
import { Account, API_URL, request } from '../lib/api';
import { Button, IconTile, styles } from '../ui/components';
import { Glass } from '../ui/Glass';
import { bankPackages, banks } from '../ui/theme';

export function Capture({ accounts, token }: { accounts: Account[]; token: string }) {
  // Atajos funciona desde iPhone, también cuando se usa la versión web en Safari.
  if (Platform.OS === 'android') return <Android accounts={accounts} token={token} />;
  return <Iphone accounts={accounts} token={token} />;
}

const newCaptureToken = (token: string) =>
  request<{ token: string }>('/auth/capture-token', { method: 'POST', token });

function Android({ accounts, token }: { accounts: Account[]; token: string }) {
  const [granted, setGranted] = useState(false);
  const [active, setActive] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const refresh = () => {
      setGranted(NotificationCapture?.hasPermission() ?? false);
      setActive(NotificationCapture?.isConfigured() ?? false);
    };
    refresh();
    const subscription = AppState.addEventListener('change', refresh);
    return () => subscription.remove();
  }, []);

  if (!NotificationCapture) {
    return (
      <Text style={styles.muted}>
        La captura automática necesita la compilación de la app para Android. No funciona en la web ni en Expo Go.
      </Text>
    );
  }

  async function activate() {
    setError('');
    try {
      const capture = await newCaptureToken(token);
      NotificationCapture!.configure(
        `${API_URL}/capture`,
        capture.token,
        accounts.flatMap((a) => bankPackages[a.bank] ?? []),
      );
      setActive(true);
      if (!NotificationCapture!.hasPermission()) NotificationCapture!.openSettings();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <View style={{ gap: 14 }}>
      <Glass style={styles.card}>
        <IconTile icon="shield-checkmark" />
        <Text style={styles.title}>Antes de activar</Text>
        <Text style={styles.muted}>
          Android te pedirá acceso a las notificaciones. Ese permiso permite verlas todas, pero MejoraBancos:
        </Text>
        <Text style={styles.muted}>
          • Solo lee las de los bancos que agregaste: {accounts.map((a) => banks[a.bank]?.name).join(', ') || 'ninguno todavía'}.{'\n'}
          • Descarta los mensajes con códigos o claves.{'\n'}
          • Envía a tu cuenta, también con la app cerrada, las que tienen un valor en pesos.{'\n'}
          • Puedes desactivarlo cuando quieras.
        </Text>
      </Glass>
      <Text style={styles.text}>
        Estado: {active && granted ? 'activa' : active ? 'falta dar el permiso' : 'desactivada'}
      </Text>
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!!accounts.length && (
        <Button title={active ? 'Actualizar bancos' : 'Acepto, activar captura'} onPress={activate} />
      )}
      {granted && <Button secondary title="Ajustes de permiso" onPress={() => NotificationCapture!.openSettings()} />}
      {active && (
        <Button secondary title="Desactivar" onPress={() => { NotificationCapture!.clear(); setActive(false); }} />
      )}
    </View>
  );
}

function Iphone({ accounts, token }: { accounts: Account[]; token: string }) {
  const [captureToken, setCaptureToken] = useState('');
  const [error, setError] = useState('');

  return (
    <View style={{ gap: 14 }}>
      <Glass style={styles.card}>
        <IconTile icon="logo-apple" />
        <Text style={styles.title}>Con Atajos (iOS 27)</Text>
        <Text style={styles.muted}>
          1. Genera tu clave de captura.{'\n'}
          2. En Atajos, crea una automatización que se active al recibir una notificación de cada banco
          ({accounts.map((a) => banks[a.bank]?.name).join(', ') || 'agrega primero tus bancos'}).{'\n'}
          3. Agrega la acción «Obtener contenido de URL» con método POST.{'\n'}
          4. Encabezado x-capture-token con tu clave.{'\n'}
          5. Cuerpo JSON: app (nombre del banco), title y text (de la notificación).{'\n'}
          No la crees para apps que no sean de bancos.
        </Text>
        <Text style={styles.label}>Dirección</Text>
        <Text selectable style={styles.text}>{API_URL}/capture</Text>
        {!!captureToken && (
          <>
            <Text style={styles.label}>Tu clave (se muestra solo ahora)</Text>
            <Text selectable style={styles.text}>{captureToken}</Text>
          </>
        )}
      </Glass>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Button
        title="Generar clave nueva"
        onPress={() =>
          newCaptureToken(token).then((c) => setCaptureToken(c.token), (e: Error) => setError(e.message))
        }
      />
      <Text style={styles.muted}>Generar una clave nueva desactiva la anterior.</Text>
    </View>
  );
}
