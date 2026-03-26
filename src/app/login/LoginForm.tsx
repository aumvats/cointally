'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export function LoginForm() {
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get('tab') === 'signup' ? 'signup' : 'signin';
  // Prevent open redirect: only allow relative paths (reject absolute and protocol-relative URLs)
  const rawRedirect = searchParams.get('redirect') || '/dashboard';
  const redirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
    ? rawRedirect
    : '/dashboard';

  const [tab, setTab] = useState<'signin' | 'signup'>(defaultTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();

    if (tab === 'signin') {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }
    } else {
      const { error: authError } = await supabase.auth.signUp({
        email,
        password,
      });
      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }
      toast('Account created! Check your email to confirm.', 'success');
    }

    router.push(redirect);
    router.refresh();
  }

  return (
    <Card className="max-w-sm w-full">
      <div className="flex gap-1 mb-6 bg-bg rounded-md p-1">
        <button
          onClick={() => setTab('signin')}
          className={`flex-1 py-2 text-sm font-medium rounded transition-colors ${
            tab === 'signin'
              ? 'bg-surface text-text-primary shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Sign in
        </button>
        <button
          onClick={() => setTab('signup')}
          className={`flex-1 py-2 text-sm font-medium rounded transition-colors ${
            tab === 'signup'
              ? 'bg-surface text-text-primary shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          }`}
        >
          Sign up
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
        <Input
          label="Password"
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
        />

        {error && (
          <div className="p-3 rounded-md bg-error/5 border border-error/20 text-sm text-error animate-[slideIn_200ms_ease-out]">
            {error}
          </div>
        )}

        <Button type="submit" loading={loading} className="w-full">
          {tab === 'signin' ? 'Sign in' : 'Create account'}
        </Button>
      </form>
    </Card>
  );
}
