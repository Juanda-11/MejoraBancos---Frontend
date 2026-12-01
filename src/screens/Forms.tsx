import { useState } from 'react';
import { Text } from 'react-native';
import { Account, Budget, request, Transaction } from '../lib/api';
import { Button, Chips, Field, styles } from '../ui/components';
import { banks, categories, money, toCents } from '../ui/theme';

type Common = { token: string; onDone: () => void };

/** Estado de envío compartido por los formularios. */
function useSubmit(onDone: () => void) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(action: () => Promise<unknown>) {
    setBusy(true);
    setError('');
    try {
      await action();
      onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return { error, busy, submit, setError };
}

const categoryOptions = Object.entries(categories).map(([value, icon]) => ({ value, label: value, icon }));
const digits = (text: string) => text.replace(/\D/g, '').slice(0, 12);

export function AccountForm({ bank: initial, token, onDone }: Common & { bank?: string }) {
  const [bank, setBank] = useState(initial ?? 'nequi');
  const [value, setValue] = useState('');
  const { error, busy, submit, setError } = useSubmit(onDone);
  return (
    <>
      <Chips
        options={Object.entries(banks).map(([v, b]) => ({ value: v, label: b.name, icon: b.icon }))}
        value={bank}
        onChange={setBank}
      />
      <Field
        label="¿Cuánto tienes hoy en esta cuenta? (pesos)"
        value={value}
        onChangeText={(t) => setValue(digits(t))}
        keyboardType="number-pad"
        placeholder="0"
      />
      {!!value && <Text style={styles.title}>{money(toCents(value))}</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Button
        title="Guardar saldo"
        busy={busy}
        onPress={() =>
          value
            ? submit(() => request('/accounts', { method: 'PUT', token, body: { bank, balanceCents: toCents(value) } }))
            : setError('Escribe el saldo')
        }
      />
    </>
  );
}

export function MovementForm({ accounts, token, onDone }: Common & { accounts: Account[] }) {
  const [accountId, setAccount] = useState(accounts[0]?.id ?? '');
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [category, setCategory] = useState('Otros');
  const [value, setValue] = useState('');
  const [description, setDescription] = useState('');
  const { error, busy, submit, setError } = useSubmit(onDone);

  if (!accounts.length) return <Text style={styles.muted}>Primero agrega un banco desde Inicio.</Text>;

  return (
    <>
      <Chips
        options={[{ value: 'expense', label: 'Salió' }, { value: 'income', label: 'Entró' }]}
        value={type}
        onChange={(v) => { setType(v); setCategory(v === 'income' ? 'Ingresos' : 'Otros'); }}
      />
      <Chips
        options={accounts.map((a) => ({ value: a.id, label: banks[a.bank]?.name ?? a.bank }))}
        value={accountId}
        onChange={setAccount}
      />
      <Field
        label="Valor (pesos)"
        value={value}
        onChangeText={(t) => setValue(digits(t))}
        keyboardType="number-pad"
        placeholder="0"
      />
      {!!value && <Text style={styles.title}>{money(toCents(value))}</Text>}
      <Chips options={categoryOptions} value={category} onChange={setCategory} />
      <Field label="Descripción (opcional)" value={description} onChangeText={setDescription} maxLength={160} />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Button
        title="Guardar movimiento"
        busy={busy}
        onPress={() =>
          toCents(value) > 0
            ? submit(() =>
                request('/transactions', {
                  method: 'POST',
                  token,
                  body: { accountId, type, category, description, amountCents: toCents(value) },
                }),
              )
            : setError('Escribe un valor mayor que cero')
        }
      />
    </>
  );
}

export function EditMovementForm({ item, token, onDone }: Common & { item: Transaction }) {
  const [category, setCategory] = useState(item.category);
  const [transfer, setTransfer] = useState(item.isTransfer ? 'yes' : 'no');
  const [confirming, setConfirming] = useState(false);
  const { error, busy, submit } = useSubmit(onDone);
  const path = `/transactions/${item.id}`;
  return (
    <>
      <Text style={styles.title}>{money(item.amountCents)}</Text>
      <Chips options={categoryOptions} value={category} onChange={setCategory} />
      <Text style={styles.label}>¿Es un traslado entre tus cuentas?</Text>
      <Chips
        options={[{ value: 'no', label: 'No' }, { value: 'yes', label: 'Sí' }]}
        value={transfer}
        onChange={setTransfer}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Button
        title="Guardar cambios"
        busy={busy}
        onPress={() =>
          submit(() => request(path, { method: 'PATCH', token, body: { category, isTransfer: transfer === 'yes' } }))
        }
      />
      <Button
        secondary
        title={confirming ? 'Confirmar: borrar para siempre' : 'Borrar movimiento'}
        busy={busy}
        onPress={() =>
          confirming ? submit(() => request(path, { method: 'DELETE', token })) : setConfirming(true)
        }
      />
    </>
  );
}

export function BudgetForm({ budget, token, onDone }: Common & { budget?: Budget }) {
  const [category, setCategory] = useState(budget?.category ?? 'Comida');
  const [value, setValue] = useState(budget ? String(budget.limitCents / 100) : '');
  const { error, busy, submit, setError } = useSubmit(onDone);
  return (
    <>
      <Chips options={categoryOptions.filter((o) => o.value !== 'Ingresos')} value={category} onChange={setCategory} />
      <Field
        label="Límite del mes (pesos)"
        value={value}
        onChangeText={(t) => setValue(digits(t))}
        keyboardType="number-pad"
        placeholder="0"
      />
      {!!value && <Text style={styles.title}>{money(toCents(value))}</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Button
        title="Guardar límite"
        busy={busy}
        onPress={() =>
          toCents(value) > 0
            ? submit(() => request('/budgets', { method: 'PUT', token, body: { category, limitCents: toCents(value) } }))
            : setError('Escribe un valor mayor que cero')
        }
      />
    </>
  );
}
