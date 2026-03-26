'use client';

import { FALLBACK_CURRENCIES, type CurrencyInfo } from '@/lib/utils/currency';

const CACHE_KEY = 'ct_countries_data';

export async function fetchCurrencies(): Promise<CurrencyInfo[]> {
  // Check localStorage cache
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch {
    // localStorage unavailable — continue
  }

  try {
    const res = await fetch('https://restcountries.com/v3.1/all?fields=name,flag,currencies');
    if (!res.ok) {
      return [...FALLBACK_CURRENCIES];
    }
    const countries = await res.json();

    const currencyMap = new Map<string, CurrencyInfo>();
    for (const country of countries) {
      if (!country.currencies) continue;
      for (const [code, meta] of Object.entries(country.currencies)) {
        if (!currencyMap.has(code)) {
          const m = meta as { name: string; symbol: string };
          currencyMap.set(code, {
            code,
            name: m.name,
            symbol: m.symbol,
            flag: country.flag || '',
          });
        }
      }
    }

    const currencies = Array.from(currencyMap.values()).sort((a, b) =>
      a.code.localeCompare(b.code)
    );

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(currencies));
    } catch {
      // localStorage write failed — non-critical
    }

    return currencies;
  } catch {
    return [...FALLBACK_CURRENCIES];
  }
}
