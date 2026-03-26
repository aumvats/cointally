import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/features/Navigation';
import { ReportSummary } from '@/components/features/ReportSummary';
import { ReportByCoin } from '@/components/features/ReportByCoin';
import { ReportByMonth } from '@/components/features/ReportByMonth';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { type Payment, type UserSettings } from '@/lib/types';
import { parsePeriod, formatDate } from '@/lib/utils/dates';
import { formatAmount, formatCryptoAmount } from '@/lib/utils/currency';
import { getCoinById } from '@/lib/utils/coins';
import { format } from 'date-fns';
import { ReportExport } from './ReportExport';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Income Report',
};

type Props = {
  params: Promise<{ period: string }>;
};

export default async function ReportDetailPage({ params }: Props) {
  const { period } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const parsed = parsePeriod(period);
  if (!parsed) redirect('/reports');

  const { data: settings } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', user.id)
    .single();

  const currency = (settings as UserSettings | null)?.currency || 'USD';

  const startDate = format(parsed.start, 'yyyy-MM-dd');
  const endDate = format(parsed.end, 'yyyy-MM-dd');

  const { data: payments } = await supabase
    .from('payments')
    .select('*')
    .eq('user_id', user.id)
    .gte('date_received', startDate)
    .lte('date_received', endDate)
    .order('date_received', { ascending: false });

  const allPayments = (payments || []) as Payment[];
  const totalIncome = allPayments.reduce((s, p) => s + (p.fiat_value ?? 0), 0);

  // Group by coin
  const coinGroups = new Map<string, { coinId: string; coinSymbol: string; coinName: string; paymentCount: number; totalFiat: number }>();
  for (const p of allPayments) {
    const existing = coinGroups.get(p.coin_id) || {
      coinId: p.coin_id,
      coinSymbol: p.coin_symbol,
      coinName: p.coin_name,
      paymentCount: 0,
      totalFiat: 0,
    };
    existing.paymentCount++;
    existing.totalFiat += p.fiat_value ?? 0;
    coinGroups.set(p.coin_id, existing);
  }

  // Group by month
  const monthGroups = new Map<string, { month: string; label: string; paymentCount: number; totalFiat: number }>();
  for (const p of allPayments) {
    const monthKey = p.date_received.substring(0, 7);
    const d = new Date(p.date_received + 'T00:00:00');
    const label = format(d, 'MMMM yyyy');
    const existing = monthGroups.get(monthKey) || {
      month: monthKey,
      label,
      paymentCount: 0,
      totalFiat: 0,
    };
    existing.paymentCount++;
    existing.totalFiat += p.fiat_value ?? 0;
    monthGroups.set(monthKey, existing);
  }

  const isQuarterly = period.includes('Q');
  const dateRange = `${format(parsed.start, 'MMM d, yyyy')} — ${format(parsed.end, 'MMM d, yyyy')}`;

  return (
    <>
      <Header />
      <main className="flex-1 bg-bg">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6 stagger-1">
            <div>
              <Link href="/reports" className="inline-flex items-center text-sm text-primary hover:underline mb-1 transition-colors group">
                <svg className="w-3.5 h-3.5 mr-1 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Reports
              </Link>
              <h1 className="text-[28px] font-bold text-text-primary">{parsed.label}</h1>
            </div>
            <ReportExport payments={allPayments} currency={currency} period={period} />
          </div>

          {allPayments.length === 0 ? (
            <Card className="text-center py-12">
              <p className="text-text-secondary text-sm">
                No payments found for {parsed.label}. Log your first payment to generate reports.
              </p>
            </Card>
          ) : (
            <div className="space-y-6 stagger-2">
              <ReportSummary
                totalIncome={totalIncome}
                paymentCount={allPayments.length}
                currency={currency}
                dateRange={dateRange}
              />

              <ReportByCoin
                data={Array.from(coinGroups.values())}
                currency={currency}
              />

              {isQuarterly && (
                <ReportByMonth
                  data={Array.from(monthGroups.values()).sort((a, b) => a.month.localeCompare(b.month))}
                  currency={currency}
                />
              )}

              {/* Full payment list */}
              <Card>
                <h3 className="text-base font-semibold text-text-primary mb-4">
                  All Payments ({allPayments.length})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-table-header">
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-text-secondary tracking-wider">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-text-secondary tracking-wider">Coin</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-text-secondary tracking-wider">Amount</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-text-secondary tracking-wider">Value</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-text-secondary tracking-wider">Client</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allPayments.map((p, idx) => {
                        const coin = getCoinById(p.coin_id);
                        return (
                          <tr
                            key={p.id}
                            className={`border-t border-border ${idx % 2 === 1 ? 'bg-table-alt' : ''}`}
                          >
                            <td className="px-4 py-3 text-sm text-text-primary whitespace-nowrap">
                              {formatDate(p.date_received)}
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <Badge label={p.coin_symbol} color={coin?.color || '#64748B'} />
                            </td>
                            <td className="px-4 py-3 text-sm text-right font-mono text-text-primary">
                              {formatCryptoAmount(p.amount)} {p.coin_symbol}
                            </td>
                            <td className="px-4 py-3 text-sm text-right font-mono text-text-primary">
                              {p.fiat_value != null
                                ? formatAmount(p.fiat_value, p.local_currency || currency)
                                : 'PENDING'}
                            </td>
                            <td className="px-4 py-3 text-sm text-text-secondary">
                              {p.client_name || '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
