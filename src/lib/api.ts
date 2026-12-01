import { Platform } from 'react-native';

// En un celular físico define EXPO_PUBLIC_API_URL con la dirección del computador o del servidor.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  (Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000');

export type Account = { id: string; bank: string; balanceCents: number; updatedAt: string };
export type Budget = {
  category: string;
  limitCents: number;
  spentCents: number;
  status: 'ok' | 'warning' | 'exceeded';
};
export type Summary = {
  totalCents: number;
  incomeCents: number;
  expenseCents: number;
  accounts: Account[];
  byCategory: { category: string; totalCents: number }[];
  budgets: Budget[];
};
export type Transaction = {
  id: string;
  bank: string;
  type: 'income' | 'expense';
  amountCents: number;
  category: string;
  description: string;
  source: 'manual' | 'notification';
  isTransfer: boolean;
  occurredAt: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function request<T>(
  path: string,
  options: { method?: string; token?: string; body?: unknown } = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers: {
        'content-type': 'application/json',
        ...(options.token && { authorization: `Bearer ${options.token}` }),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError('No hay conexión con el servidor', 0);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(data?.message) ? data.message.join('\n') : data?.message;
    throw new ApiError(message ?? 'Algo salió mal', response.status);
  }
  return data as T;
}
