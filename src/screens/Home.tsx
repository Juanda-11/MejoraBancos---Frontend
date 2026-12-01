import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Summary, Transaction } from '../lib/api';
import { Empty, IconButton, IconTile, styles } from '../ui/components';
import { Glass } from '../ui/Glass';
import { banks, colors, money } from '../ui/theme';
import { MovementRow } from './Movements';

type Props = {
  name: string;
  top: number;
  summary: Summary;
  transactions: Transaction[];
  onAccount: (bank?: string) => void;
  onCapture: () => void;
  onLogout: () => void;
  onSeeAll: () => void;
};

export function Home(props: Props) {
  const { summary } = props;
  return (
    <View style={{ gap: 18 }}>
      {/* Encabezado oscuro con borde ondulado. */}
      <View>
        <LinearGradient
          colors={[colors.espresso, '#4A2F22', colors.cocoa]}
          style={[local.hero, { paddingTop: props.top + 12 }]}>
          <View style={styles.between}>
            <IconButton dark icon="notifications-outline" label="Captura automática" onPress={props.onCapture} />
            <Text style={local.hello}>Hola, {props.name}</Text>
            <IconButton dark icon="log-out-outline" label="Cerrar sesión" onPress={props.onLogout} />
          </View>
          <Glass dark style={local.balance}>
            <Text style={local.caption}>Saldo total estimado</Text>
            <Text style={local.total} numberOfLines={1} adjustsFontSizeToFit>
              {money(summary.totalCents)}
            </Text>
            <View style={styles.row}>
              <Flow icon="arrow-down-circle" label="Entró este mes" value={summary.incomeCents} />
              <Flow icon="arrow-up-circle" label="Salió este mes" value={summary.expenseCents} />
            </View>
          </Glass>
        </LinearGradient>
        <Svg width="100%" height={56} viewBox="0 0 400 56" preserveAspectRatio="none" style={local.wave}>
          <Path d="M0 0 L400 0 L400 18 C 350 14 320 42 230 48 C 120 56 90 4 0 4 Z" fill={colors.cocoa} />
        </Svg>
      </View>

      <View style={local.section}>
        <Text style={styles.title}>Mis bancos</Text>
        <View style={local.grid}>
          {summary.accounts.map((a) => (
            <Pressable
              key={a.id}
              accessibilityRole="button"
              accessibilityLabel={`Corregir saldo de ${banks[a.bank]?.name}`}
              style={local.cell}
              onPress={() => props.onAccount(a.bank)}>
              <IconTile icon={banks[a.bank]?.icon ?? 'card'} size={72} />
              <Text style={styles.text}>{banks[a.bank]?.name ?? a.bank}</Text>
              <Text style={styles.muted} numberOfLines={1}>{money(a.balanceCents)}</Text>
              <Text style={local.date}>
                al {new Date(a.updatedAt).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}
              </Text>
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" style={local.cell} onPress={() => props.onAccount()}>
            <IconTile icon="add" size={72} />
            <Text style={styles.text}>Agregar</Text>
            <Text style={styles.muted}>banco</Text>
          </Pressable>
        </View>

        <View style={styles.between}>
          <Text style={styles.title}>Recientes</Text>
          <Pressable accessibilityRole="button" onPress={props.onSeeAll}>
            <Text style={styles.label}>Ver todos</Text>
          </Pressable>
        </View>
        {props.transactions.length ? (
          props.transactions.slice(0, 4).map((t) => <MovementRow key={t.id} item={t} />)
        ) : (
          <Empty icon="receipt-outline" text="Aquí verás lo que entra y sale de tus bancos." />
        )}
      </View>
    </View>
  );
}

function Flow(props: { icon: 'arrow-down-circle' | 'arrow-up-circle'; label: string; value: number }) {
  return (
    <View style={[styles.row, { flex: 1, gap: 8 }]}>
      <Ionicons name={props.icon} size={26} color={colors.cream} />
      <View style={{ flex: 1 }}>
        <Text style={local.caption}>{props.label}</Text>
        <Text style={local.flow} numberOfLines={1}>{money(props.value)}</Text>
      </View>
    </View>
  );
}

const local = StyleSheet.create({
  hero: { paddingHorizontal: 20, paddingBottom: 20, gap: 20 },
  hello: { color: colors.cream, fontSize: 17, fontWeight: '700', flex: 1, textAlign: 'center' },
  balance: { padding: 22, gap: 10 },
  caption: { color: colors.stone, fontSize: 12 },
  total: { color: colors.white, fontSize: 36, fontWeight: '800' },
  flow: { color: colors.white, fontSize: 15, fontWeight: '700' },
  wave: { marginTop: -1 },
  section: { paddingHorizontal: 20, gap: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 18 },
  cell: { width: '33.33%', alignItems: 'center', gap: 4 },
  date: { fontSize: 10, color: colors.cocoa },
});
