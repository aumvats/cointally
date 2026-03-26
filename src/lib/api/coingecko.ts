export async function fetchHistoricalPrice(
  coinId: string,
  date: string // CoinGecko dd-mm-yyyy format — callers must convert from ISO using toCoingeckoDate()
): Promise<{ price_usd: number } | { error: string }> {
  try {
    const res = await fetch(`/api/price?coin=${encodeURIComponent(coinId)}&date=${encodeURIComponent(date)}`);
    if (!res.ok) {
      return { error: 'price_unavailable' };
    }
    return await res.json();
  } catch {
    return { error: 'price_unavailable' };
  }
}
