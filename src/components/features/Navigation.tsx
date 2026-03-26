'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const authLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/payments', label: 'Payments' },
  { href: '/reports', label: 'Reports' },
  { href: '/settings', label: 'Settings' },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAuthPage = ['/dashboard', '/payments', '/reports', '/settings'].some((p) =>
    pathname.startsWith(p)
  );

  return (
    <header className="bg-surface border-b border-border sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-lg font-semibold text-text-primary tracking-tight">
          CoinTally
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {isAuthPage ? (
            <AuthNav pathname={pathname} />
          ) : (
            <PublicNav pathname={pathname} />
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 -mr-2 text-text-secondary hover:text-text-primary transition-colors"
          aria-label="Toggle menu"
        >
          {mobileOpen ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface animate-[fadeIn_120ms_ease-out]">
          <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
            {isAuthPage ? (
              <MobileAuthNav pathname={pathname} onClose={() => setMobileOpen(false)} />
            ) : (
              <MobilePublicNav pathname={pathname} onClose={() => setMobileOpen(false)} />
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function PublicNav({ pathname }: { pathname: string }) {
  return (
    <>
      <Link
        href="/pricing"
        className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
          pathname === '/pricing'
            ? 'text-primary font-medium'
            : 'text-text-secondary hover:text-text-primary'
        }`}
      >
        Pricing
      </Link>
      <Link
        href="/login"
        className="px-3 py-1.5 text-sm text-text-secondary hover:text-text-primary rounded-md transition-colors"
      >
        Log in
      </Link>
      <Link
        href="/login?tab=signup"
        className="ml-1 px-4 py-1.5 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover active:bg-primary-active active:scale-[0.98] transition-all"
      >
        Sign up free
      </Link>
    </>
  );
}

function MobilePublicNav({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  return (
    <>
      <Link
        href="/pricing"
        onClick={onClose}
        className={`px-3 py-2.5 text-sm rounded-md transition-colors ${
          pathname === '/pricing'
            ? 'text-primary font-medium bg-primary/5'
            : 'text-text-secondary hover:text-text-primary hover:bg-bg'
        }`}
      >
        Pricing
      </Link>
      <Link
        href="/login"
        onClick={onClose}
        className="px-3 py-2.5 text-sm text-text-secondary hover:text-text-primary hover:bg-bg rounded-md transition-colors"
      >
        Log in
      </Link>
      <Link
        href="/login?tab=signup"
        onClick={onClose}
        className="mt-1 px-4 py-2.5 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary-hover text-center transition-colors"
      >
        Sign up free
      </Link>
    </>
  );
}

function AuthNav({ pathname }: { pathname: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <>
      {authLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
            pathname.startsWith(link.href)
              ? 'text-primary font-medium bg-primary/5'
              : 'text-text-secondary hover:text-text-primary hover:bg-bg'
          }`}
        >
          {link.label}
        </Link>
      ))}
      <button
        onClick={handleSignOut}
        disabled={loading}
        className="ml-2 px-3 py-1.5 text-sm text-text-secondary hover:text-text-primary hover:bg-bg rounded-md transition-colors"
      >
        Sign out
      </button>
    </>
  );
}

function MobileAuthNav({ pathname, onClose }: { pathname: string; onClose: () => void }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    onClose();
    router.push('/');
    router.refresh();
  }

  return (
    <>
      {authLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          onClick={onClose}
          className={`px-3 py-2.5 text-sm rounded-md transition-colors ${
            pathname.startsWith(link.href)
              ? 'text-primary font-medium bg-primary/5'
              : 'text-text-secondary hover:text-text-primary hover:bg-bg'
          }`}
        >
          {link.label}
        </Link>
      ))}
      <button
        onClick={handleSignOut}
        disabled={loading}
        className="mt-1 px-3 py-2.5 text-sm text-left text-text-secondary hover:text-text-primary hover:bg-bg rounded-md transition-colors border-t border-border"
      >
        Sign out
      </button>
    </>
  );
}
