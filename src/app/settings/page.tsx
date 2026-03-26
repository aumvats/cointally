import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Header } from '@/components/features/Navigation';
import { type UserSettings } from '@/lib/types';
import { SettingsForm } from './SettingsForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Settings',
};

export default async function SettingsPage() {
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

  const currentSettings: UserSettings = (settings as UserSettings | null) || {
    user_id: user.id,
    currency: 'USD',
    tax_year_start_month: 1,
  };

  return (
    <>
      <Header />
      <main className="flex-1 bg-bg">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <h1 className="text-[28px] font-bold text-text-primary mb-6 stagger-1">Settings</h1>
          <div className="stagger-2">
            <SettingsForm settings={currentSettings} />
          </div>
        </div>
      </main>
    </>
  );
}
