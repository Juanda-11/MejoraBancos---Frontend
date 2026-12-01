import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, AppState, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import NotificationCapture from './modules/notification-capture';
import { ApiError, Budget, request, Summary, Transaction } from './src/lib/api';
import { loadSession, saveSession, Session } from './src/lib/session';
import { Auth } from './src/screens/Auth';
import { Budgets } from './src/screens/Budgets';
import { Capture } from './src/screens/Capture';
import { AccountForm, BudgetForm, EditMovementForm, MovementForm } from './src/screens/Forms';
import { Home } from './src/screens/Home';
import { Insights } from './src/screens/Insights';
import { Movements } from './src/screens/Movements';
import { Button, Sheet, styles } from './src/ui/components';
import { Tab, TabBar } from './src/ui/TabBar';
import { colors } from './src/ui/theme';

type Open =
  | { kind: 'account'; bank?: string }
  | { kind: 'movement' }
  | { kind: 'edit'; item: Transaction }
  | { kind: 'budget'; budget?: Budget }
  | { kind: 'capture' };

const titles: Record<Open['kind'], string> = {
  account: 'Saldo del banco',
  movement: 'Nuevo movimiento',
  edit: 'Corregir movimiento',
  budget: 'Límite mensual',
  capture: 'Captura automática',
};

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    loadSession().then(setSession, () => setSession(null));
  }, []);

  const change = useCallback((next: Session | null) => {
    // Al salir, el celular deja de capturar notificaciones.
    if (!next) NotificationCapture?.clear();
    setSession(next);
    saveSession(next).catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      {session === undefined ? (
        <ActivityIndicator style={{ flex: 1 }} color={colors.cocoa} />
      ) : session ? (
        <Main session={session} onLogout={() => change(null)} />
      ) : (
        <Auth onSession={change} />
      )}
    </SafeAreaProvider>
  );
}

function Main({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('home');
  const [open, setOpen] = useState<Open | null>(null);
  const [data, setData] = useState<{ summary: Summary; transactions: Transaction[] } | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const { token } = session;

  const load = useCallback(async () => {
    try {
      const [summary, transactions] = await Promise.all([
        request<Summary>('/summary', { token }),
        request<Transaction[]>('/transactions', { token }),
      ]);
      setData({ summary, transactions });
      setError('');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onLogout();
      else setError((e as Error).message);
    }
  }, [token, onLogout]);

  useEffect(() => {
    load();
    NotificationCapture?.flush();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      NotificationCapture?.flush();
      load();
    });
    // Refresco periódico mientras la app está abierta.
    const timer = setInterval(load, 30_000);
    return () => {
      subscription.remove();
      clearInterval(timer);
    };
    // Solo depende del token: onLogout cambia en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const done = () => {
    setOpen(null);
    load();
  };

  return (
    <LinearGradient colors={[colors.paper, colors.cream, colors.stone, colors.taupe]} style={{ flex: 1 }}>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
        {!data ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 16 }}>
            {error ? (
              <>
                <Text style={styles.error}>{error}</Text>
                <Button title="Reintentar" onPress={load} />
                <Button secondary title="Cerrar sesión" onPress={onLogout} />
              </>
            ) : (
              <ActivityIndicator color={colors.cocoa} />
            )}
          </View>
        ) : (
          <ScrollView
            key={tab}
            contentContainerStyle={[
              { paddingBottom: insets.bottom + 110, gap: 14 },
              tab !== 'home' && { paddingTop: insets.top + 20, paddingHorizontal: 20 },
            ]}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }}
              />
            }>
            {!!error && <Text style={[styles.error, { padding: 8 }]}>{error}</Text>}
            {tab === 'home' && (
              <Home
                name={session.name}
                top={insets.top}
                summary={data.summary}
                transactions={data.transactions}
                onAccount={(bank) => setOpen({ kind: 'account', bank })}
                onCapture={() => setOpen({ kind: 'capture' })}
                onLogout={onLogout}
                onSeeAll={() => setTab('movements')}
              />
            )}
            {tab === 'movements' && (
              <Movements items={data.transactions} onSelect={(item) => setOpen({ kind: 'edit', item })} />
            )}
            {tab === 'budgets' && (
              <Budgets summary={data.summary} onEdit={(budget) => setOpen({ kind: 'budget', budget })} />
            )}
            {tab === 'insights' && <Insights summary={data.summary} token={token} />}
          </ScrollView>
        )}
        {data && (
          <TabBar tab={tab} bottom={insets.bottom} onChange={setTab} onAdd={() => setOpen({ kind: 'movement' })} />
        )}
      </View>
      {open && data && (
        <Sheet visible title={titles[open.kind]} onClose={() => setOpen(null)}>
          {open.kind === 'account' && <AccountForm bank={open.bank} token={token} onDone={done} />}
          {open.kind === 'movement' && (
            <MovementForm accounts={data.summary.accounts} token={token} onDone={done} />
          )}
          {open.kind === 'edit' && <EditMovementForm item={open.item} token={token} onDone={done} />}
          {open.kind === 'budget' && <BudgetForm budget={open.budget} token={token} onDone={done} />}
          {open.kind === 'capture' && <Capture accounts={data.summary.accounts} token={token} />}
        </Sheet>
      )}
    </LinearGradient>
  );
}
