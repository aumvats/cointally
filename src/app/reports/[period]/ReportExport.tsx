'use client';

import { Button } from '@/components/ui/Button';
import { type Payment } from '@/lib/types';
import { generateCSV, downloadCSV } from '@/lib/utils/csv';

type ReportExportProps = {
  payments: Payment[];
  currency: string;
  period: string;
};

export function ReportExport({ payments, currency, period }: ReportExportProps) {
  function handleExport() {
    const csv = generateCSV(payments, currency);
    downloadCSV(csv, `cointally-${period}-income-report.csv`);
  }

  return (
    <Button variant="secondary" onClick={handleExport} disabled={payments.length === 0}>
      Export CSV
    </Button>
  );
}
