import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export type Session = { token: string; name: string };
const KEY = 'session';
// La versión web es solo para desarrollo; en celular se usa el almacén seguro del sistema.
const web = Platform.OS === 'web';

export async function loadSession(): Promise<Session | null> {
  const raw = web ? localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
}

export async function saveSession(session: Session | null) {
  if (web) {
    if (session) localStorage.setItem(KEY, JSON.stringify(session));
    else localStorage.removeItem(KEY);
  } else if (session) {
    await SecureStore.setItemAsync(KEY, JSON.stringify(session));
  } else {
    await SecureStore.deleteItemAsync(KEY);
  }
}
