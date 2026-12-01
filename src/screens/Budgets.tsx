import { Pressable, Text, View } from 'react-native';
import type { Budget, Summary } from '../lib/api';
import { Button, Empty, IconTile, Progress, styles } from '../ui/components';
import { Glass } from '../ui/Glass';
import { categories, colors, money } from '../ui/theme';

const states = {
  ok: { color: colors.income, text: 'Vas bien' },
  warning: { color: '#B7791F', text: 'Cerca del límite' },
  exceeded: { color: colors.danger, text: 'Te pasaste' },
};

export function Budgets(props: { summary: Summary; onEdit: (budget?: Budget) => void }) {
  return (
    <View style={{ gap: 14 }}>
      <Text style={styles.heading}>Presupuesto</Text>
      <Text style={styles.muted}>Límites del mes por categoría.</Text>
      {props.summary.budgets.map((b) => (
        <Pressable key={b.category} accessibilityRole="button" onPress={() => props.onEdit(b)}>
          <Glass style={styles.card}>
            <View style={styles.row}>
              <IconTile icon={categories[b.category] ?? 'pricetag'} />
              <View style={{ flex: 1 }}>
                <Text style={styles.text}>{b.category}</Text>
                <Text style={styles.muted}>{money(b.spentCents)} de {money(b.limitCents)}</Text>
              </View>
              <Text style={[styles.label, { color: states[b.status].color }]}>{states[b.status].text}</Text>
            </View>
            <Progress value={b.spentCents / b.limitCents} color={states[b.status].color} />
          </Glass>
        </Pressable>
      ))}
      {!props.summary.budgets.length && (
        <Empty icon="pie-chart-outline" text="Crea un límite y te avisamos cuando te acerques." />
      )}
      <Button title="Nuevo límite" onPress={() => props.onEdit()} />
    </View>
  );
}
