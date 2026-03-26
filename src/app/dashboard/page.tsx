import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/features/Navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatAmount, formatCryptoAmount } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/dates';
import { getCoinById } from '@/lib/utils/coins';
import { type Payment, type UserSettings } from '@/lib/types';
import { DashboardClient } from './DashboardClient';
import Link from 'next/link';
import { startOfMonth, startOfQuarter, startOfYear, format, subMonths } from 'date-fns';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Dashboard',
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Fetch user settings
  const { data: settings } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', user.id)
    .single();

  const currency = (settings as UserSettings | null)?.currency || 'USD';

  // Fetch all payments
  const { data: payments } = await supabase
    .from('payments')
    .select('*')
    .eq('user_id', user.id)
    .order('date_received', { ascending: false });

  const allPayments = (payments || []) as Payment[];

  const now = new Date();
  const monthStart = format(startOfMonth(now), 'yyyy-MM-dd');
  const quarterStart = format(startOfQuarter(now), 'yyyy-MM-dd');
  const yearStart = format(startOfYear(now), 'yyyy-MM-dd');

  const monthPayments = allPayments.filter((p) => p.date_received >= monthStart);
  const quarterPayments = allPayments.filter((p) => p.date_received >= quarterStart);
  const yearPayments = allPayments.filter((p) => p.date_received >= yearStart);

  const sumFiat = (ps: Payment[]) =>
    ps.reduce((s, p) => s + (p.fiat_value ?? 0), 0);

  const monthIncome = sumFiat(monthPayments);
  const quarterIncome = sumFiat(quarterPayments);
  const yearIncome = sumFiat(yearPayments);

  // Top coin (by count in current quarter)
  const coinCounts = new Map<string, number>();
  for (const p of quarterPayments) {
    coinCounts.set(p.coin_id, (coinCounts.get(p.coin_id) || 0) + 1);
  }
  let topCoin = '—';
  let topCoinCount = 0;
  for (const [coinId, count] of coinCounts) {
    if (count > topCoinCount) {
      topCoin = getCoinById(coinId)?.symbol || coinId;
      topCoinCount = count;
    }
  }

  // Chart data: last 6 months
  const chartData = [];
  for (let i = 5; i >= 0; i--) {
    const d = subMonths(now, i);
    const mStart = format(startOfMonth(d), 'yyyy-MM-dd');
    const mEnd = format(new Date(d.getFullYear(), d.getMonth() + 1, 0), 'yyyy-MM-dd');
    const income = allPayments
      .filter((p) => p.date_received >= mStart && p.date_received <= mEnd)
      .reduce((s, p) => s + (p.fiat_value ?? 0), 0);
    chartData.push({
      month: format(d, 'MMM'),
      income,
    });
  }

  const recentPayments = allPayments.slice(0, 5);
  const monthPaymentCount = monthPayments.length;

  return (
    <>
      <Header />
      <main className="flex-1 bg-bg">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6 stagger-1">
            <h1 className="text-[28px] font-bold text-text-primary">Dashboard</h1>
            <Link
              href="/payments/new"
              className="inline-flex items-center h-10 px-4 rounded-md bg-primary text-white text-sm font-medium hover:bg-primary-hover active:bg-primary-active active:scale-[0.98] transition-all"
            >
              + Add Payment
            </Link>
          </div>

          {/* Free tier banner */}
          <div className="mb-6 p-3 rounded-md bg-primary/5 border border-primary/15 text-sm text-text-secondary flex items-center gap-2 stagger-2">
            <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{monthPaymentCount} of 10 free payments used this month</span>
            {monthPaymentCount >= 8 && (
              <Link href="/pricing" className="ml-auto text-primary text-xs font-medium hover:underline">
                Upgrade
              </Link>
            )}
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 stagger-3">
            <Card>
              <p className="text-[13px] text-text-secondary mb-1">This Month</p>
              <p className="text-2xl font-medium font-mono text-text-primary">
                {formatAmount(monthIncome, currency)}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                {monthPayments.length} payment{monthPayments.length !== 1 ? 's' : ''}
              </p>
            </Card>
            <Card>
              <p className="text-[13px] text-text-secondary mb-1">This Quarter</p>
              <p className="text-2xl font-medium font-mono text-text-primary">
                {formatAmount(quarterIncome, currency)}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                {quarterPayments.length} payment{quarterPayments.length !== 1 ? 's' : ''}
              </p>
            </Card>
            <Card>
              <p className="text-[13px] text-text-secondary mb-1">This Year</p>
              <p className="text-2xl font-medium font-mono text-text-primary">
                {formatAmount(yearIncome, currency)}
              </p>
              <p className="text-xs text-text-secondary mt-1">
                Top coin: {topCoin}
              </p>
            </Card>
          </div>

          {/* Chart */}
          <Card className="mb-8 stagger-4">
            <h2 className="text-base font-semibold text-text-primary mb-4">
              Income Trend (6 months)
            </h2>
            <DashboardClient chartData={chartData} currency={currency} />
          </Card>

          {/* Recent Payments */}
          <Card className="stagger-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-text-primary">
                Recent Payments
              </h2>
              <Link href="/payments" className="inline-flex items-center text-sm text-primary hover:underline transition-colors group">
                View all
                <svg className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            {recentPayments.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-text-secondary mb-3">
                  No payments yet. Add your first payment to get started.
                </p>
                <Link
                  href="/payments/new"
                  className="text-sm text-primary font-medium hover:underline"
                >
                  Add payment
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recentPayments.map((p) => {
                  const coin = getCoinById(p.coin_id);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <Badge label={p.coin_symbol} color={coin?.color || '#64748B'} />
                        <div>
                          <p className="text-sm text-text-primary font-mono font-medium">
                            {formatCryptoAmount(p.amount)} {p.coin_symbol}
                          </p>
                          <p className="text-xs text-text-secondary">
                            {formatDate(p.date_received)}
                            {p.client_name ? ` · ${p.client_name}` : ''}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-mono font-medium text-text-primary text-right">
                        {p.fiat_value != null
                          ? formatAmount(p.fiat_value, p.local_currency || currency)
                          : <span className="text-warning">Pending</span>}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </main>
    </>
  );
}
