import { Pressable, Text, View } from 'react-native';
import type { Transaction } from '../lib/api';
import { Empty, IconTile, styles } from '../ui/components';
import { Glass } from '../ui/Glass';
import { banks, categories, colors, money } from '../ui/theme';

export function MovementRow({ item, onPress }: { item: Transaction; onPress?: () => void }) {
  const income = item.type === 'income';
  const date = new Date(item.occurredAt).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
  return (
    <Pressable disabled={!onPress} onPress={onPress}>
      <Glass radius={24} style={[styles.row, { padding: 12 }]}>
        <IconTile icon={item.isTransfer ? 'swap-horizontal' : (categories[item.category] ?? 'pricetag')} />
        <View style={{ flex: 1 }}>
          <Text style={styles.text} numberOfLines={1}>
            {item.isTransfer ? 'Traslado entre tus cuentas' : item.category}
          </Text>
          <Text style={styles.muted} numberOfLines={1}>
            {banks[item.bank]?.name ?? item.bank} · {date} · {item.source === 'manual' ? 'Manual' : 'Automático'}
          </Text>
          {!!item.description && <Text style={styles.muted} numberOfLines={1}>{item.description}</Text>}
        </View>
        <Text style={[styles.text, { color: income ? colors.income : colors.espresso }]}>
          {income ? '+' : '-'}{money(item.amountCents)}
        </Text>
      </Glass>
    </Pressable>
  );
}

export function Movements(props: { items: Transaction[]; onSelect: (item: Transaction) => void }) {
  return (
    <View style={{ gap: 12 }}>
      <Text style={styles.heading}>Movimientos</Text>
      <Text style={styles.muted}>Toca un movimiento para corregirlo o borrarlo.</Text>
      {props.items.length ? (
        props.items.map((t) => <MovementRow key={t.id} item={t} onPress={() => props.onSelect(t)} />)
      ) : (
        <Empty icon="receipt-outline" text="Todavía no hay movimientos." />
      )}
    </View>
  );
}
