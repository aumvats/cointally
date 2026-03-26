export default function Loading() {
  return (
    <main className="flex-1 flex items-center justify-center px-4 py-24">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-3 border-border border-t-primary rounded-full animate-spin" />
        <p className="text-sm text-text-secondary">Loading...</p>
      </div>
    </main>
  );
}
