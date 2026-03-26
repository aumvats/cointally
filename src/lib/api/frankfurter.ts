export async function fetchExchangeRate(
  from: string,
  to: string,
  date: string // yyyy-MM-dd format
): Promise<{ rate: number; currency: string; fallback?: boolean } | { error: string }> {
  if (from === to) {
    return { rate: 1, currency: to };
  }
  try {
    const res = await fetch(`/api/rate?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(date)}`);
    if (!res.ok) {
      return { rate: 1, currency: 'USD', fallback: true };
    }
    return await res.json();
  } catch {
    return { rate: 1, currency: 'USD', fallback: true };
  }
}
