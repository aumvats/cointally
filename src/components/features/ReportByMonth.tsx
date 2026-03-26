import { Table } from '@/components/ui/Table';
import { formatAmount } from '@/lib/utils/currency';

type MonthGroup = {
  month: string;
  label: string;
  paymentCount: number;
  totalFiat: number;
};

type ReportByMonthProps = {
  data: MonthGroup[];
  currency: string;
};

export function ReportByMonth({ data, currency }: ReportByMonthProps) {
  const columns = [
    {
      key: 'month',
      header: 'Month',
      render: (row: MonthGroup) => <span>{row.label}</span>,
    },
    {
      key: 'payments',
      header: 'Payments',
      render: (row: MonthGroup) => <span>{row.paymentCount}</span>,
    },
    {
      key: 'total',
      header: 'Total',
      className: 'text-right font-mono',
      render: (row: MonthGroup) => (
        <span className="font-mono">{formatAmount(row.totalFiat, currency)}</span>
      ),
    },
  ];

  return (
    <div>
      <h3 className="text-base font-semibold text-text-primary mb-3">By Month</h3>
      <Table columns={columns} data={data} keyFn={(r) => r.month} emptyMessage="No payments in this period." />
    </div>
  );
}
