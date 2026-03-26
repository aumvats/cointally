import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/features/Navigation';
import { PaymentTable } from '@/components/features/PaymentTable';
import { type Payment, type UserSettings } from '@/lib/types';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Payment Ledger',
};

export default async function PaymentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: settings } = await supabase
    .from('user_settings')
    .select('*')
    .eq('user_id', user.id)
    .single();

  const currency = (settings as UserSettings | null)?.currency || 'USD';

  const { data: payments } = await supabase
    .from('payments')
    .select('*')
    .eq('user_id', user.id)
    .order('date_received', { ascending: false });

  return (
    <>
      <Header />
      <main className="flex-1 bg-bg">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6 stagger-1">
            <h1 className="text-[28px] font-bold text-text-primary">Payment Ledger</h1>
            <Link
              href="/payments/new"
              className="inline-flex items-center h-10 px-4 rounded-md bg-primary text-white text-sm font-medium hover:bg-primary-hover active:bg-primary-active active:scale-[0.98] transition-all"
            >
              + Add Payment
            </Link>
          </div>
          <PaymentTable
            payments={(payments || []) as Payment[]}
            currency={currency}
          />
        </div>
      </main>
    </>
  );
}
