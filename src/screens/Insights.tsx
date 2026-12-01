import { useState } from 'react';
import { Text, View } from 'react-native';
import { request, Summary } from '../lib/api';
import { Button, Empty, IconTile, Progress, styles } from '../ui/components';
import { Glass } from '../ui/Glass';
import { categories, colors, money } from '../ui/theme';

export function Insights({ summary, token }: { summary: Summary; token: string }) {
  const [analysis, setAnalysis] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function analyze() {
    setBusy(true);
    setError('');
    try {
      setAnalysis((await request<{ analysis: string }>('/insights', { method: 'POST', token })).analysis);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ gap: 14 }}>
      <Text style={styles.heading}>Análisis</Text>
      {summary.byCategory.length ? (
        <Glass style={styles.card}>
          <Text style={styles.title}>En qué se fue este mes</Text>
          {summary.byCategory.map((c) => (
            <View key={c.category} style={{ gap: 6 }}>
              <View style={styles.between}>
                <Text style={styles.text}>{c.category}</Text>
                <Text style={styles.muted}>{money(c.totalCents)}</Text>
              </View>
              <Progress value={c.totalCents / summary.expenseCents} color={colors.cocoa} />
            </View>
          ))}
        </Glass>
      ) : (
        <Empty icon={categories.Otros} text="Aún no hay gastos este mes." />
      )}
      <Glass style={styles.card}>
        <View style={styles.row}>
          <IconTile icon="sparkles" />
          <Text style={[styles.title, { flex: 1 }]}>Consejos con IA</Text>
        </View>
        <Text style={styles.muted}>
          Al analizar, se envían a Gemini (Google) solo tus totales y categorías del mes. No se envían
          nombres, cuentas ni textos de notificaciones.
        </Text>
        {!!analysis && <Text style={[styles.text, { fontWeight: '400', lineHeight: 22 }]}>{analysis}</Text>}
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Button title="Analizar mi mes" onPress={analyze} busy={busy} />
      </Glass>
    </View>
  );
}
