'use client';

import { useState } from 'react';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { type Payment } from '@/lib/types';
import { formatAmount, formatCryptoAmount } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/dates';
import { getCoinById } from '@/lib/utils/coins';

type PaymentTableProps = {
  payments: Payment[];
  currency: string;
};

export function PaymentTable({ payments, currency }: PaymentTableProps) {
  const [search, setSearch] = useState('');
  const [coinFilter, setCoinFilter] = useState('all');

  const uniqueCoins = Array.from(new Set(payments.map((p) => p.coin_id)));

  const filtered = payments.filter((p) => {
    const matchesSearch =
      search === '' ||
      p.coin_name.toLowerCase().includes(search.toLowerCase()) ||
      p.coin_symbol.toLowerCase().includes(search.toLowerCase()) ||
      (p.client_name && p.client_name.toLowerCase().includes(search.toLowerCase()));
    const matchesCoin = coinFilter === 'all' || p.coin_id === coinFilter;
    return matchesSearch && matchesCoin;
  });

  const columns = [
    {
      key: 'date',
      header: 'Date',
      render: (p: Payment) => <span className="whitespace-nowrap">{formatDate(p.date_received)}</span>,
    },
    {
      key: 'coin',
      header: 'Coin',
      render: (p: Payment) => {
        const coin = getCoinById(p.coin_id);
        return <Badge label={p.coin_symbol} color={coin?.color || '#64748B'} />;
      },
    },
    {
      key: 'amount',
      header: 'Amount',
      className: 'text-right font-mono',
      render: (p: Payment) => (
        <span className="font-mono">{formatCryptoAmount(p.amount)} {p.coin_symbol}</span>
      ),
    },
    {
      key: 'value',
      header: 'Value',
      className: 'text-right font-mono',
      render: (p: Payment) =>
        p.fiat_value != null ? (
          <span className="font-mono">{formatAmount(p.fiat_value, p.local_currency || currency)}</span>
        ) : (
          <StatusBadge status="pending" />
        ),
    },
    {
      key: 'client',
      header: 'Client',
      render: (p: Payment) => (
        <span className="text-text-secondary">{p.client_name || '—'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p: Payment) => <StatusBadge status={p.status} />,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search by coin or client..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <select
          value={coinFilter}
          onChange={(e) => setCoinFilter(e.target.value)}
          className="h-10 px-3 rounded-md border border-border bg-surface text-text-primary text-sm transition-all focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/12"
        >
          <option value="all">All coins</option>
          {uniqueCoins.map((coinId) => {
            const coin = getCoinById(coinId);
            return (
              <option key={coinId} value={coinId}>
                {coin?.name || coinId}
              </option>
            );
          })}
        </select>
      </div>

      <Table
        columns={columns}
        data={filtered}
        keyFn={(p) => p.id}
        emptyMessage="No payments found. Add your first payment to get started."
      />
    </div>
  );
}
