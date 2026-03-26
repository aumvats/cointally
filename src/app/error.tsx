'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-24">
      <div className="text-center max-w-md">
        <h1 className="text-[28px] font-bold text-text-primary mb-2">Something went wrong</h1>
        <p className="text-text-secondary mb-6">
          An unexpected error occurred. Please try again.
        </p>
        <button
          onClick={reset}
          className="inline-flex items-center h-10 px-6 rounded-md bg-primary text-white text-sm font-medium hover:bg-primary-hover active:bg-primary-active active:scale-[0.98] transition-all"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
