'use client';

import { useState } from 'react';
import { Header } from '@/components/features/Navigation';
import { Card } from '@/components/ui/Card';
import { getMonthlyPeriods, getQuarterlyPeriods } from '@/lib/utils/dates';
import { useRouter } from 'next/navigation';

export default function ReportsPage() {
  const [tab, setTab] = useState<'monthly' | 'quarterly'>('monthly');
  const router = useRouter();

  const monthlyPeriods = getMonthlyPeriods(12);
  const quarterlyPeriods = getQuarterlyPeriods(8);

  const periods = tab === 'monthly' ? monthlyPeriods : quarterlyPeriods;

  return (
    <>
      <Header />
      <main className="flex-1 bg-bg">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-[28px] font-bold text-text-primary mb-6 stagger-1">Reports</h1>

          <div className="flex gap-1 mb-6 bg-surface border border-border rounded-md p-1 w-fit stagger-2">
            <button
              onClick={() => setTab('monthly')}
              className={`px-4 py-2 text-sm font-medium rounded transition-all ${
                tab === 'monthly'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setTab('quarterly')}
              className={`px-4 py-2 text-sm font-medium rounded transition-all ${
                tab === 'quarterly'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg'
              }`}
            >
              Quarterly
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 stagger-3">
            {periods.map((period) => (
              <Card key={period.value} hoverable className="cursor-pointer group">
                <button
                  onClick={() => router.push(`/reports/${period.value}`)}
                  className="w-full text-left"
                >
                  <p className="text-base font-semibold text-text-primary">
                    {period.label}
                  </p>
                  <p className="text-xs text-text-secondary mt-1 flex items-center gap-1">
                    View income report
                    <svg className="w-3 h-3 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </p>
                </button>
              </Card>
            ))}
          </div>

          {periods.length === 0 && (
            <Card className="text-center py-12">
              <p className="text-text-secondary text-sm">
                No report periods available. Add payments to generate reports.
              </p>
            </Card>
          )}
        </div>
      </main>
    </>
  );
}
