'use client';

import dynamic from 'next/dynamic';

const IncomeChart = dynamic(
  () => import('@/components/features/IncomeChart').then((mod) => mod.IncomeChart),
  {
    loading: () => (
      <div className="h-64 flex items-center justify-center text-sm text-text-secondary">
        Loading chart...
      </div>
    ),
    ssr: false,
  }
);

type DashboardClientProps = {
  chartData: { month: string; income: number }[];
  currency: string;
};

export function DashboardClient({ chartData, currency }: DashboardClientProps) {
  return <IncomeChart data={chartData} currency={currency} />;
}
