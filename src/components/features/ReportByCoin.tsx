import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { formatAmount } from '@/lib/utils/currency';
import { getCoinById } from '@/lib/utils/coins';

type CoinGroup = {
  coinId: string;
  coinSymbol: string;
  coinName: string;
  paymentCount: number;
  totalFiat: number;
};

type ReportByCoinProps = {
  data: CoinGroup[];
  currency: string;
};

export function ReportByCoin({ data, currency }: ReportByCoinProps) {
  const columns = [
    {
      key: 'coin',
      header: 'Cryptocurrency',
      render: (row: CoinGroup) => {
        const coin = getCoinById(row.coinId);
        return (
          <div className="flex items-center gap-2">
            <Badge label={row.coinSymbol} color={coin?.color || '#64748B'} />
            <span>{row.coinName}</span>
          </div>
        );
      },
    },
    {
      key: 'payments',
      header: 'Payments',
      render: (row: CoinGroup) => <span>{row.paymentCount}</span>,
    },
    {
      key: 'total',
      header: 'Total',
      className: 'text-right font-mono',
      render: (row: CoinGroup) => (
        <span className="font-mono">{formatAmount(row.totalFiat, currency)}</span>
      ),
    },
  ];

  return (
    <div>
      <h3 className="text-base font-semibold text-text-primary mb-3">By Cryptocurrency</h3>
      <Table columns={columns} data={data} keyFn={(r) => r.coinId} emptyMessage="No payments in this period." />
    </div>
  );
}
