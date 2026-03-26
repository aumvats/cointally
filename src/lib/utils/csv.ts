import Papa from 'papaparse';
import type { Payment } from '@/lib/types';
import { formatDateShort } from './dates';

export function generateCSV(payments: Payment[], currency: string): string {
  const rows = payments.map((p) => ({
    Date: formatDateShort(p.date_received),
    Cryptocurrency: `${p.coin_name} (${p.coin_symbol})`,
    'Crypto Amount': p.amount,
    'Exchange Rate (USD)': p.exchange_rate_usd ?? 'PENDING',
    'Exchange Rate (Local)': p.exchange_rate_local ?? 'PENDING',
    [`${currency} Value`]: p.fiat_value ?? 'PENDING',
    Client: p.client_name ?? '',
    Note: p.note ?? '',
  }));

  return Papa.unparse(rows);
}

export function downloadCSV(csvString: string, filename: string): void {
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
