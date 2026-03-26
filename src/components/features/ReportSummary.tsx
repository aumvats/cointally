import { Card } from '@/components/ui/Card';
import { formatAmount } from '@/lib/utils/currency';

type ReportSummaryProps = {
  totalIncome: number;
  paymentCount: number;
  currency: string;
  dateRange: string;
};

export function ReportSummary({ totalIncome, paymentCount, currency, dateRange }: ReportSummaryProps) {
  return (
    <Card>
      <p className="text-sm text-text-secondary mb-1">Total Income</p>
      <p className="text-3xl font-medium font-mono text-text-primary">
        {formatAmount(totalIncome, currency)}
      </p>
      <p className="text-sm text-text-secondary mt-2">
        {paymentCount} payment{paymentCount !== 1 ? 's' : ''} &middot; {dateRange}
      </p>
    </Card>
  );
}
