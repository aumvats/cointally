'use client';

import { useState, useRef, useEffect } from 'react';
import { TOP_20_COINS, type Coin } from '@/lib/utils/coins';
import { Badge } from '@/components/ui/Badge';

type CoinSelectorProps = {
  value: Coin | null;
  onChange: (coin: Coin) => void;
  className?: string;
};

export function CoinSelector({ value, onChange, className = '' }: CoinSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = TOP_20_COINS.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div ref={ref} className={`relative ${className}`}>
      <label className="block text-sm font-medium text-text-primary mb-1.5">
        Cryptocurrency
      </label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="w-full h-10 px-3 rounded-md border border-border bg-surface text-sm text-left flex items-center gap-2 transition-all focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/12"
      >
        {value ? (
          <>
            <Badge label={value.symbol} color={value.color} />
            <span className="text-text-primary">{value.name}</span>
          </>
        ) : (
          <span className="text-text-secondary/60">Select a cryptocurrency</span>
        )}
        <svg className="ml-auto h-4 w-4 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-full bg-surface border border-border rounded-md shadow-[0_4px_12px_rgba(0,0,0,0.08)] max-h-64 overflow-hidden">
          <div className="p-2">
            <input
              type="text"
              placeholder="Search coins..."
              aria-label="Search cryptocurrencies"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-8 px-2 text-sm border border-border rounded bg-bg text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-primary"
              autoFocus
            />
          </div>
          <div className="overflow-y-auto max-h-48">
            {filtered.map((coin) => (
              <button
                key={coin.id}
                type="button"
                onClick={() => {
                  onChange(coin);
                  setOpen(false);
                  setSearch('');
                }}
                className="w-full px-3 py-2 text-sm text-left flex items-center gap-2 hover:bg-bg transition-colors"
              >
                <Badge label={coin.symbol} color={coin.color} />
                <span className="text-text-primary">{coin.name}</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="px-3 py-4 text-sm text-text-secondary text-center">
                No coins found
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
