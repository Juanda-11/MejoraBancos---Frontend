import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export const colors = {
  espresso: '#291C0E',
  cocoa: '#6E473B',
  taupe: '#A78D78',
  stone: '#BEB5A9',
  cream: '#E1D4C2',
  // Derivados para contraste y estados.
  paper: '#EFE7DB',
  white: '#FFF9F0',
  income: '#3F6B45',
  danger: '#9C3B2E',
};

export const banks: Record<string, { name: string; icon: IconName }> = {
  nequi: { name: 'Nequi', icon: 'phone-portrait' },
  daviplata: { name: 'DaviPlata', icon: 'wallet' },
  davivienda: { name: 'Davivienda', icon: 'home' },
  nu: { name: 'Nu', icon: 'card' },
  bancolombia: { name: 'Bancolombia', icon: 'business' },
};

export const bankPackages: Record<string, string[]> = {
  nequi: ['com.nequi.MobileApp'],
  daviplata: ['com.davivienda.daviplataapp'],
  davivienda: ['com.davivienda.daviviendaapp'],
  nu: ['com.nu.production'],
  bancolombia: ['com.todo1.mobile', 'co.com.bancolombia.personas.superapp'],
};

export const categories: Record<string, IconName> = {
  Comida: 'restaurant',
  Mercado: 'cart',
  Transporte: 'car',
  Entretenimiento: 'film',
  Servicios: 'flash',
  Salud: 'medkit',
  Retiros: 'cash',
  Ingresos: 'trending-up',
  Otros: 'ellipsis-horizontal',
};

export const money = (cents: number) =>
  `${cents < 0 ? '-' : ''}$ ${Math.round(Math.abs(cents) / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

/** Texto escrito por el usuario en pesos enteros -> centavos. */
export const toCents = (text: string) => Number(text.replace(/\D/g, '')) * 100;
