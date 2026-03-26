import { Header } from '@/components/features/Navigation';
import { PaymentCalculator } from '@/components/features/PaymentCalculator';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CoinTally — Turn Crypto Payments into Tax-Ready Income Reports',
};

export default function LandingPage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-4 pt-20 pb-6 md:pt-24 md:pb-8 text-center">
          <div className="stagger-1">
            <p className="inline-block text-xs font-medium text-accent bg-accent/8 px-3 py-1 rounded-full mb-4 tracking-wide uppercase">
              Crypto income tracking
            </p>
          </div>
          <h1 className="text-[28px] md:text-[36px] font-bold text-text-primary leading-tight max-w-2xl mx-auto stagger-2">
            Turn crypto payments into tax-ready income reports
          </h1>
          <p className="mt-4 text-text-secondary max-w-xl mx-auto stagger-3">
            Log a crypto payment — coin, amount, date received — and instantly see its fair
            market value in your local currency. The exact number your tax authority needs.
          </p>
        </section>

        {/* Calculator */}
        <section className="max-w-6xl mx-auto px-4 pb-16 stagger-4">
          <PaymentCalculator />
        </section>

        {/* Features */}
        <section className="bg-surface border-t border-border py-16">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-[22px] font-semibold text-text-primary text-center mb-10">
              Why CoinTally?
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <div className="w-9 h-9 rounded-lg bg-primary/8 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  Accurate historical pricing
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Fetches the exact price of any crypto on the date you received it.
                  No manual lookups, no guesswork.
                </p>
              </Card>
              <Card>
                <div className="w-9 h-9 rounded-lg bg-accent/8 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  Your local currency
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Auto-detects your currency and converts with real exchange rates
                  from the same date. EUR, GBP, JPY — 30+ currencies.
                </p>
              </Card>
              <Card>
                <div className="w-9 h-9 rounded-lg bg-success/8 flex items-center justify-center mb-3">
                  <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-text-primary mb-2">
                  Export-ready reports
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Monthly and quarterly income summaries exportable as CSV. Send
                  straight to your accountant or import into tax software.
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Pricing teaser */}
        <section className="max-w-6xl mx-auto px-4 py-16 text-center">
          <h2 className="text-[22px] font-semibold text-text-primary mb-2">
            Free to start. Pro when you need it.
          </h2>
          <p className="text-text-secondary mb-6">
            10 payments/month free. Unlimited for $12/month.
          </p>
          <Link
            href="/pricing"
            className="inline-flex items-center text-primary font-medium text-sm hover:underline transition-colors group"
          >
            View pricing details
            <svg className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-text-secondary">
          CoinTally — Crypto income tracking for freelancers and small businesses.
        </div>
      </footer>
    </>
  );
}
