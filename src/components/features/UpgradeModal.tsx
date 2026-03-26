'use client';

import { Button } from '@/components/ui/Button';
import Link from 'next/link';

type UpgradeModalProps = {
  onClose: () => void;
};

export function UpgradeModal({ onClose }: UpgradeModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center animate-[fadeIn_120ms_ease-out]">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-surface rounded-lg border border-border p-8 max-w-md w-full mx-4 shadow-lg animate-[scaleIn_200ms_ease-out]">
        <h2 className="text-xl font-semibold text-text-primary mb-2">
          Free tier limit reached
        </h2>
        <p className="text-sm text-text-secondary mb-6">
          You&apos;ve used all 10 free payments this month. Upgrade to Pro for unlimited
          payments, full history, and quarterly reports.
        </p>
        <div className="flex gap-3">
          <Link href="/pricing" className="flex-1">
            <Button className="w-full">Upgrade to Pro — $12/mo</Button>
          </Link>
          <Button variant="secondary" onClick={onClose}>
            Maybe later
          </Button>
        </div>
      </div>
    </div>
  );
}
