import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/features/Navigation';
import { PaymentForm } from '@/components/features/PaymentForm';
import { type UserSettings } from '@/lib/types';
import { NewPaymentGuard } from './NewPaymentGuard';
import { startOfMonth, format } from 'date-fns';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Add Payment',
};

export default async function NewPaymentPage() {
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

  // Check free tier: count payments this month
  const monthStart = format(startOfMonth(new Date()), 'yyyy-MM-dd');
  const { count } = await supabase
    .from('payments')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('date_received', monthStart);

  const monthlyCount = count ?? 0;

  return (
    <>
      <Header />
      <main className="flex-1 bg-bg">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <NewPaymentGuard monthlyCount={monthlyCount}>
            <PaymentForm currency={currency} userId={user.id} />
          </NewPaymentGuard>
        </div>
      </main>
    </>
  );
}
