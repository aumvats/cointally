import { Suspense } from 'react';
import { Header } from '@/components/features/Navigation';
import { LoginForm } from './LoginForm';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Log In',
};

export default function LoginPage() {
  return (
    <>
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="stagger-1">
          <Suspense fallback={<div className="max-w-sm w-full space-y-4"><Skeleton className="h-48 w-full" /></div>}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </>
  );
}
