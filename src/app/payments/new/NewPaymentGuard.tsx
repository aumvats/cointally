'use client';

import { useState, type ReactNode } from 'react';
import { UpgradeModal } from '@/components/features/UpgradeModal';

type NewPaymentGuardProps = {
  monthlyCount: number;
  children: ReactNode;
};

export function NewPaymentGuard({ monthlyCount, children }: NewPaymentGuardProps) {
  const [showModal, setShowModal] = useState(monthlyCount >= 10);

  if (showModal) {
    return <UpgradeModal onClose={() => setShowModal(false)} />;
  }

  return <>{children}</>;
}
