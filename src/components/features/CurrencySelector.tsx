'use client';

import { useState, useRef, useEffect } from 'react';
import { type CurrencyInfo, FALLBACK_CURRENCIES } from '@/lib/utils/currency';
import { fetchCurrencies } from '@/lib/api/restcountries';

type CurrencySelectorProps = {
  value: string;
  onChange: (code: string) => void;
  className?: string;
};

export function CurrencySelector({ value, onChange, className = '' }: CurrencySelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [currencies, setCurrencies] = useState<CurrencyInfo[]>([...FALLBACK_CURRENCIES]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchCurrencies().then(setCurrencies);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = currencies.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
  );

  const selected = currencies.find((c) => c.code === value);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full h-10 px-3 rounded-md border border-border bg-surface text-sm text-left flex items-center gap-2 transition-all focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/12"
      >
        {selected ? (
          <>
            <span>{selected.flag}</span>
            <span className="text-text-primary font-medium">{selected.code}</span>
            <span className="text-text-secondary text-xs truncate">{selected.name}</span>
          </>
        ) : (
          <span className="text-text-primary font-medium">{value}</span>
        )}
        <svg className="ml-auto h-4 w-4 text-text-secondary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-full bg-surface border border-border rounded-md shadow-[0_4px_12px_rgba(0,0,0,0.08)] max-h-64 overflow-hidden">
          <div className="p-2">
            <input
              type="text"
              placeholder="Search currencies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-8 px-2 text-sm border border-border rounded bg-bg text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-primary"
              autoFocus
            />
          </div>
          <div className="overflow-y-auto max-h-48">
            {filtered.map((cur) => (
              <button
                key={cur.code}
                type="button"
                onClick={() => {
                  onChange(cur.code);
                  setOpen(false);
                  setSearch('');
                }}
                className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 hover:bg-bg transition-colors"
              >
                <span>{cur.flag}</span>
                <span className="font-medium text-text-primary">{cur.code}</span>
                <span className="text-text-secondary text-xs truncate">{cur.name}</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="px-3 py-4 text-sm text-text-secondary text-center">
                No currencies found
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
