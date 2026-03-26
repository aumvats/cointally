'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CurrencySelector } from '@/components/features/CurrencySelector';
import { useToast } from '@/components/ui/Toast';
import { createClient } from '@/lib/supabase/client';
import { type UserSettings, type Month } from '@/lib/types';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type SettingsFormProps = {
  settings: UserSettings;
};

export function SettingsForm({ settings }: SettingsFormProps) {
  const [currency, setCurrency] = useState(settings.currency);
  const [taxMonth, setTaxMonth] = useState(settings.tax_year_start_month);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  async function handleSave() {
    setSaving(true);
    const supabase = createClient();

    const { error } = await supabase.from('user_settings').upsert({
      user_id: settings.user_id,
      currency,
      tax_year_start_month: taxMonth,
    });

    if (error) {
      toast('Failed to save settings. Please try again.', 'error');
      setSaving(false);
      return;
    }

    try {
      localStorage.setItem('ct_currency_pref', currency);
    } catch {
      // localStorage write failed — non-critical
    }

    toast('Settings saved!', 'success');
    setSaving(false);
  }

  return (
    <Card className="max-w-md">
      <h2 className="text-lg font-semibold text-text-primary mb-4">Preferences</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Local currency
          </label>
          <CurrencySelector value={currency} onChange={setCurrency} />
        </div>

        <div>
          <label className="block text-sm font-medium text-text-primary mb-1.5">
            Tax year start month
          </label>
          <select
            value={taxMonth}
            onChange={(e) => setTaxMonth(Number(e.target.value) as Month)}
            className="w-full h-10 px-3 rounded-md border border-border bg-surface text-text-primary text-sm transition-all focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/12"
          >
            {MONTHS.map((m, i) => (
              <option key={i + 1} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <Button onClick={handleSave} loading={saving} className="w-full">
          Save settings
        </Button>
      </div>
    </Card>
  );
}
