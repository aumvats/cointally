export type Payment = {
  id: string;
  user_id: string;
  coin_id: string;
  coin_symbol: string;
  coin_name: string;
  amount: number;
  date_received: string;
  client_name: string | null;
  note: string | null;
  fiat_value: number | null;
  exchange_rate_usd: number | null;
  exchange_rate_local: number | null;
  local_currency: string;
  status: 'active' | 'pending';
  created_at: string;
};

export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type UserSettings = {
  user_id: string;
  currency: string;
  tax_year_start_month: Month;
};

export type PriceResult = {
  price_usd: number;
} | {
  error: string;
};

export type RateResult = {
  rate: number;
  currency: string;
  fallback?: boolean;
} | {
  error: string;
};
