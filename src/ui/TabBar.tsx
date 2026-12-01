import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Glass } from './Glass';
import { colors, IconName } from './theme';

export type Tab = 'home' | 'movements' | 'budgets' | 'insights';

const tabs: { id: Tab; label: string; icon: IconName; active: IconName }[] = [
  { id: 'home', label: 'Inicio', icon: 'home-outline', active: 'home' },
  { id: 'movements', label: 'Movimientos', icon: 'swap-vertical-outline', active: 'swap-vertical' },
  { id: 'budgets', label: 'Presupuesto', icon: 'pie-chart-outline', active: 'pie-chart' },
  { id: 'insights', label: 'Análisis', icon: 'sparkles-outline', active: 'sparkles' },
];

export function TabBar(props: { tab: Tab; bottom: number; onChange: (tab: Tab) => void; onAdd: () => void }) {
  const item = (t: (typeof tabs)[number]) => {
    const selected = t.id === props.tab;
    return (
      <Pressable
        key={t.id}
        accessibilityRole="tab"
        accessibilityState={{ selected }}
        onPress={() => props.onChange(t.id)}
        style={[styles.item, selected && styles.selected]}>
        <Ionicons name={selected ? t.active : t.icon} size={22} color={selected ? colors.espresso : colors.cocoa} />
        <Text numberOfLines={1} style={[styles.label, selected && { color: colors.espresso }]}>
          {t.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.wrap, { bottom: Math.max(props.bottom, 12), pointerEvents: 'box-none' }]}>
      <Glass radius={34} style={styles.bar}>
        {tabs.slice(0, 2).map(item)}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Agregar movimiento"
          onPress={props.onAdd}
          style={styles.add}>
          <Ionicons name="add" size={28} color={colors.cream} />
        </Pressable>
        {tabs.slice(2).map(item)}
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 14, right: 14, alignItems: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', width: '100%', maxWidth: 452, padding: 6, gap: 2 },
  item: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 8, borderRadius: 26 },
  selected: { backgroundColor: 'rgba(255,249,240,0.8)' },
  label: { fontSize: 10, fontWeight: '600', color: colors.cocoa },
  add: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.espresso,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,249,240,0.6)',
    marginHorizontal: 4,
  },
});
