'use client';

import { useState, useEffect } from 'react';
import { CoinSelector } from './CoinSelector';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { type Coin, getCoinById } from '@/lib/utils/coins';
import { formatAmount, formatCryptoAmount } from '@/lib/utils/currency';
import { toCoingeckoDate, todayISO } from '@/lib/utils/dates';
import { fetchHistoricalPrice } from '@/lib/api/coingecko';
import { fetchExchangeRate } from '@/lib/api/frankfurter';
import { detectUserCurrency } from '@/lib/api/ipapi';
import Link from 'next/link';

export function PaymentCalculator() {
  const [coin, setCoin] = useState<Coin | null>(getCoinById('bitcoin') || null);
  const [amount, setAmount] = useState('0.5');
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [currency, setCurrency] = useState('USD');
  const [result, setResult] = useState<{
    fiatValue: number;
    ratePerCoin: number;
    currency: string;
    fallback?: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    detectUserCurrency().then(setCurrency);
  }, []);

  async function handleCalculate() {
    if (!coin || !amount || !date) return;

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Amount must be greater than 0');
      return;
    }

    const today = todayISO();
    if (date > today) {
      setError('Date must be today or earlier');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    const cgDate = toCoingeckoDate(date);
    const priceResult = await fetchHistoricalPrice(coin.id, cgDate);

    if ('error' in priceResult) {
      setError('Price lookup is taking longer than expected. Try again in a moment.');
      setLoading(false);
      return;
    }

    const rateResult = await fetchExchangeRate('USD', currency, date);
    const rate = 'error' in rateResult ? 1 : rateResult.rate;
    const isFallback = 'error' in rateResult || ('fallback' in rateResult && rateResult.fallback);

    const fiatValue = numAmount * priceResult.price_usd * rate;
    const ratePerCoin = priceResult.price_usd * rate;

    setResult({
      fiatValue,
      ratePerCoin,
      currency: isFallback ? 'USD' : currency,
      fallback: isFallback || undefined,
    });
    setLoading(false);
  }

  return (
    <Card className="max-w-md w-full mx-auto">
      <h3 className="text-lg font-semibold text-text-primary mb-4">
        Try it — enter a crypto payment
      </h3>

      <div className="space-y-4">
        <CoinSelector value={coin} onChange={setCoin} />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary">Amount</label>
          <input
            type="number"
            step="any"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="h-10 px-3 rounded-md border border-border bg-surface text-text-primary font-mono text-sm transition-all focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/12"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary">Date received</label>
          <input
            type="date"
            value={date}
            max={todayISO()}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 px-3 rounded-md border border-border bg-surface text-text-primary text-sm transition-all focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/12"
          />
        </div>

        <Button onClick={handleCalculate} loading={loading} className="w-full">
          Calculate value
        </Button>

        {error && (
          <div className="p-3 rounded-md bg-error/5 border border-error/20 text-sm text-error animate-[slideIn_200ms_ease-out]">
            {error}
            <button
              onClick={handleCalculate}
              className="ml-2 underline font-medium"
            >
              Retry
            </button>
          </div>
        )}

        {loading && (
          <div className="space-y-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}

        {result && (
          <div className="mt-2 p-4 bg-bg rounded-lg border border-border space-y-2 animate-[slideIn_200ms_ease-out]">
            <p className="text-sm text-text-secondary">
              {formatCryptoAmount(parseFloat(amount))} {coin?.symbol} on{' '}
              {new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
            <p className="text-2xl font-medium font-mono text-text-primary">
              {formatAmount(result.fiatValue, result.currency)}
            </p>
            <p className="text-xs text-text-secondary">
              at {formatAmount(result.ratePerCoin, result.currency)}/{coin?.symbol}
            </p>
            {result.fallback && (
              <p className="text-xs text-warning">
                Showing USD values — local currency conversion temporarily unavailable.
              </p>
            )}
            <div className="pt-3 border-t border-border">
              <Link href="/login?tab=signup">
                <Button className="w-full">Save to your ledger — Create free account</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
