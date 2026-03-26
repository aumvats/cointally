'use client';

const CACHE_KEY = 'ct_currency_detect';
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

type CachedResult = {
  currency: string;
  timestamp: number;
};

export async function detectUserCurrency(): Promise<string> {
  // Check localStorage cache
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed: CachedResult = JSON.parse(cached);
      if (Date.now() - parsed.timestamp < CACHE_TTL) {
        return parsed.currency;
      }
    }
  } catch {
    // localStorage unavailable or corrupt — continue
  }

  try {
    const res = await fetch('https://ipapi.co/json/');
    if (!res.ok) {
      return 'USD';
    }
    const data = await res.json();
    const currency = data.currency || 'USD';

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ currency, timestamp: Date.now() }));
    } catch {
      // localStorage write failed — non-critical
    }

    return currency;
  } catch {
    return 'USD';
  }
}
