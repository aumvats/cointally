'use client';

import { useState } from 'react';
import { Header } from '@/components/features/Navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

const plans = [
  {
    name: 'Free',
    price: 0,
    annual: 0,
    features: [
      '10 payments per month',
      'Top 20 cryptocurrencies',
      'Auto-detected local currency',
      'Monthly income summary',
      'CSV export (monthly)',
      '90-day payment history',
    ],
    cta: 'Get started free',
    ctaHref: '/login?tab=signup',
    highlight: false,
  },
  {
    name: 'Pro',
    price: 12,
    annual: 9,
    features: [
      'Unlimited payments',
      '200+ cryptocurrencies',
      'Full history (unlimited)',
      'Monthly & quarterly reports',
      'CSV and JSON export',
      'Custom client/project tags',
      'Bulk CSV import',
      'Priority data refresh',
    ],
    cta: 'Upgrade to Pro',
    ctaHref: '#',
    highlight: true,
  },
  {
    name: 'Team',
    price: 29,
    annual: 24,
    features: [
      'Everything in Pro',
      'Up to 5 team members',
      'Shared payment ledger',
      'Role-based access',
      'Consolidated team reports',
      'Multi-wallet labeling',
      'Report scheduling',
    ],
    cta: 'Coming soon',
    ctaHref: '#',
    highlight: false,
    disabled: true,
  },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <>
      <Header />
      <main className="flex-1 bg-bg">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="text-center mb-10 stagger-1">
            <h1 className="text-[28px] font-bold text-text-primary">
              Simple, transparent pricing
            </h1>
            <p className="mt-2 text-text-secondary">
              Free to start. Upgrade when your crypto income grows.
            </p>
          </div>

          {/* Annual toggle */}
          <div className="flex items-center justify-center gap-3 mb-10 stagger-2">
            <span className={`text-sm transition-colors ${!annual ? 'text-text-primary font-medium' : 'text-text-secondary'}`}>
              Monthly
            </span>
            <button
              onClick={() => setAnnual(!annual)}
              role="switch"
              aria-checked={annual}
              aria-label="Toggle annual billing"
              className={`relative w-11 h-6 rounded-full transition-colors focus:outline-none focus:ring-3 focus:ring-primary/12 ${
                annual ? 'bg-primary' : 'bg-border'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-normal ${
                  annual ? 'translate-x-5' : ''
                }`}
              />
            </button>
            <span className={`text-sm transition-colors ${annual ? 'text-text-primary font-medium' : 'text-text-secondary'}`}>
              Annual <span className="text-success text-xs font-medium">(2 months free)</span>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 stagger-3">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`flex flex-col relative ${
                  plan.highlight ? 'border-primary border-2 shadow-[0_2px_12px_rgba(29,78,216,0.08)]' : ''
                } ${plan.disabled ? 'opacity-60' : ''}`}
              >
                {plan.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-medium text-white bg-primary px-3 py-0.5 rounded-full">
                    Most popular
                  </span>
                )}
                <h3 className="text-lg font-semibold text-text-primary">{plan.name}</h3>
                <div className="mt-3 mb-4">
                  <span className="text-3xl font-medium font-mono text-text-primary">
                    ${annual ? plan.annual : plan.price}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-sm text-text-secondary">/month</span>
                  )}
                  {annual && plan.price > 0 && (
                    <p className="text-xs text-text-secondary mt-1">
                      ${plan.annual * 12}/year
                    </p>
                  )}
                </div>
                <ul className="space-y-2.5 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="text-sm text-text-secondary flex items-start gap-2">
                      <svg className="w-4 h-4 text-success mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                {plan.disabled ? (
                  <Button variant="secondary" disabled className="w-full">
                    {plan.cta}
                  </Button>
                ) : (
                  <Link href={plan.ctaHref}>
                    <Button
                      variant={plan.highlight ? 'primary' : 'secondary'}
                      className="w-full"
                    >
                      {plan.cta}
                    </Button>
                  </Link>
                )}
              </Card>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
