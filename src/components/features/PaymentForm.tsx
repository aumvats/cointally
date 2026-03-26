'use client';

import { useState } from 'react';
import { CoinSelector } from './CoinSelector';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { type Coin } from '@/lib/utils/coins';
import { formatAmount, formatCryptoAmount } from '@/lib/utils/currency';
import { toCoingeckoDate, todayISO, isFutureDate } from '@/lib/utils/dates';
import { fetchHistoricalPrice } from '@/lib/api/coingecko';
import { fetchExchangeRate } from '@/lib/api/frankfurter';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

type PaymentFormProps = {
  currency: string;
  userId: string;
};

export function PaymentForm({ currency, userId }: PaymentFormProps) {
  const [coin, setCoin] = useState<Coin | null>(null);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [clientName, setClientName] = useState('');
  const [note, setNote] = useState('');
  const [preview, setPreview] = useState<{
    fiatValue: number;
    rateUsd: number;
    rateLocal: number;
    currency: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  async function fetchPreview() {
    if (!coin || !amount || !date) return;

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    if (isFutureDate(date)) {
      setError('Date must be today or earlier');
      return;
    }

    setLoading(true);
    setError(null);
    setPreview(null);

    const cgDate = toCoingeckoDate(date);
    const priceResult = await fetchHistoricalPrice(coin.id, cgDate);

    if ('error' in priceResult) {
      setError('Could not fetch price. The payment will be saved with a "pending" status.');
      setLoading(false);
      return;
    }

    let rate = 1;
    let displayCurrency = currency;
    if (currency !== 'USD') {
      const rateResult = await fetchExchangeRate('USD', currency, date);
      if (!('error' in rateResult)) {
        rate = rateResult.rate;
        if (rateResult.fallback) {
          displayCurrency = 'USD';
        }
      } else {
        displayCurrency = 'USD';
      }
    }

    setPreview({
      fiatValue: numAmount * priceResult.price_usd * rate,
      rateUsd: priceResult.price_usd,
      rateLocal: priceResult.price_usd * rate,
      currency: displayCurrency,
    });
    setLoading(false);
  }

  async function handleSave() {
    if (!coin || !amount || !date) return;

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    setSaving(true);
    const supabase = createClient();

    const paymentData = {
      user_id: userId,
      coin_id: coin.id,
      coin_symbol: coin.symbol,
      coin_name: coin.name,
      amount: numAmount,
      date_received: date,
      client_name: clientName || null,
      note: note || null,
      fiat_value: preview?.fiatValue ?? null,
      exchange_rate_usd: preview?.rateUsd ?? null,
      exchange_rate_local: preview?.rateLocal ?? null,
      local_currency: preview?.currency ?? currency,
      status: preview ? 'active' : 'pending',
    };

    const { error: insertError } = await supabase.from('payments').insert(paymentData);

    if (insertError) {
      toast('Failed to save payment. Please try again.', 'error');
      setSaving(false);
      return;
    }

    toast('Payment saved!', 'success');
    router.push('/payments');
    router.refresh();
  }

  return (
    <Card className="max-w-lg">
      <h2 className="text-xl font-semibold text-text-primary mb-6">Add Payment</h2>

      <div className="space-y-4">
        <CoinSelector value={coin} onChange={setCoin} />

        <Input
          label="Amount"
          type="number"
          step="any"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          className="font-mono"
        />

        <Input
          label="Date received"
          type="date"
          value={date}
          max={todayISO()}
          onChange={(e) => setDate(e.target.value)}
        />

        <Input
          label="Client name (optional)"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="e.g., Acme Corp"
        />

        <Input
          label="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g., December invoice"
        />

        <Button
          variant="secondary"
          onClick={fetchPreview}
          loading={loading}
          disabled={!coin || !amount || !date}
          className="w-full"
        >
          Calculate fiat value
        </Button>

        {error && (
          <div className="p-3 rounded-md bg-error/5 border border-error/20 text-sm text-error animate-[slideIn_200ms_ease-out]">
            {error}
          </div>
        )}

        {loading && (
          <div className="space-y-2">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-8 w-1/2" />
          </div>
        )}

        {preview && (
          <div className="p-4 bg-bg rounded-lg border border-border space-y-1 animate-[slideIn_200ms_ease-out]">
            <p className="text-sm text-text-secondary">
              {formatCryptoAmount(parseFloat(amount))} {coin?.symbol} on{' '}
              {new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
            <p className="text-2xl font-medium font-mono text-text-primary">
              {formatAmount(preview.fiatValue, preview.currency)}
            </p>
            <p className="text-xs text-text-secondary">
              Rate: {formatAmount(preview.rateLocal, preview.currency)}/{coin?.symbol}
            </p>
          </div>
        )}

        <Button
          onClick={handleSave}
          loading={saving}
          disabled={!coin || !amount || !date}
          className="w-full"
        >
          {preview ? 'Save payment' : 'Save with pending price'}
        </Button>
      </div>
    </Card>
  );
}
