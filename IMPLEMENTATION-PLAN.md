# CoinTally — Implementation Plan

## Tech Stack
- **Framework:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS + `@next/font` for Inter + JetBrains Mono
- **Database:** Supabase (PostgreSQL, Row Level Security)
- **Auth:** Supabase Auth (email + password only)
- **Charts:** Recharts (lightweight, composable)
- **APIs:** CoinGecko, Frankfurter, ipapi.co, REST Countries (all no-auth)
- **Deployment:** Vercel

## Project Setup
- **Package manager:** npm
- **Key dependencies:**
  - `@supabase/supabase-js@^2` — database + auth client
  - `@supabase/ssr@^0` — Next.js App Router SSR cookies
  - `recharts@^2` — income trend chart
  - `date-fns@^3` — date formatting and arithmetic
  - `papaparse@^5` — CSV generation for report export

- **`.env.example`:**
  ```
  NEXT_PUBLIC_SUPABASE_URL=
  NEXT_PUBLIC_SUPABASE_ANON_KEY=
  ```
  No other env vars needed — all external APIs are key-free.

## Supabase Schema (apply as migrations)

```sql
-- payments
create table payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  coin_id text not null,           -- CoinGecko ID e.g. "ethereum"
  coin_symbol text not null,       -- "ETH"
  coin_name text not null,         -- "Ethereum"
  amount numeric(20,8) not null,
  date_received date not null,
  client_name text,
  note text,
  fiat_value numeric(20,2),        -- null = pending
  exchange_rate_usd numeric(20,8), -- USD price per 1 coin on date
  exchange_rate_local numeric(20,8),-- local fiat per 1 coin on date
  local_currency text not null default 'USD',
  status text not null default 'active', -- 'active' | 'pending'
  created_at timestamptz default now()
);
alter table payments enable row level security;
create policy "users own payments" on payments
  for all using (auth.uid() = user_id);

-- price_cache (historical prices never change — cache forever)
create table price_cache (
  coin_id text not null,
  date text not null,              -- "dd-mm-yyyy" format (CoinGecko format)
  price_usd numeric(20,8) not null,
  primary key (coin_id, date)
);

-- rate_cache (historical FX rates never change — cache forever)
create table rate_cache (
  date date not null,
  from_currency text not null default 'USD',
  to_currency text not null,
  rate numeric(20,8) not null,
  primary key (date, from_currency, to_currency)
);

-- user_settings
create table user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  currency text not null default 'USD',
  tax_year_start_month int not null default 1 -- 1=Jan
);
alter table user_settings enable row level security;
create policy "users own settings" on user_settings
  for all using (auth.uid() = user_id);
```

## File Structure

```
src/
├── app/
│   ├── layout.tsx                  # Root layout: fonts, metadata, Supabase provider
│   ├── page.tsx                    # Landing page with live calculator
│   ├── login/page.tsx              # Auth page (sign-in + sign-up tabs)
│   ├── dashboard/page.tsx          # Income overview: totals, chart, recent payments
│   ├── payments/
│   │   ├── page.tsx                # Payment ledger: table, search, coin filter
│   │   └── new/page.tsx            # Add payment form + instant fiat preview
│   ├── reports/
│   │   ├── page.tsx                # Report index: period selector
│   │   └── [period]/page.tsx       # Report detail: breakdown + export
│   ├── settings/page.tsx           # Currency, tax year start
│   ├── pricing/page.tsx            # Plan comparison
│   └── api/
│       ├── price/route.ts          # GET /api/price?coin=ethereum&date=15-12-2025
│       ├── rate/route.ts           # GET /api/rate?from=USD&to=EUR&date=2025-12-15
│       └── coins/route.ts          # GET /api/coins — top 20 coin list with metadata
├── components/
│   ├── ui/
│   │   ├── Button.tsx              # Primary / Secondary / Ghost variants
│   │   ├── Input.tsx               # With label, error, focus ring
│   │   ├── Card.tsx                # Surface card with optional hover
│   │   ├── Badge.tsx               # Crypto coin badge with brand color
│   │   ├── Toast.tsx               # Toast container + useToast hook
│   │   ├── Table.tsx               # Alternating rows, sticky header
│   │   └── Skeleton.tsx            # Skeleton loader blocks
│   └── features/
│       ├── PaymentCalculator.tsx   # Landing page live calculator widget
│       ├── PaymentForm.tsx         # Add payment form (reused in /payments/new)
│       ├── PaymentTable.tsx        # Sortable ledger table for /payments
│       ├── IncomeChart.tsx         # Recharts bar chart of income by month
│       ├── ReportSummary.tsx       # Summary card: total income, payment count
│       ├── ReportByCoin.tsx        # Table: income grouped by coin
│       ├── ReportByMonth.tsx       # Table: income grouped by month
│       ├── CurrencySelector.tsx    # Dropdown with flag + currency code
│       ├── CoinSelector.tsx        # Searchable dropdown for top 20 coins
│       └── UpgradeModal.tsx        # Free tier limit reached modal
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Browser Supabase client
│   │   ├── server.ts               # Server Supabase client (cookies)
│   │   └── middleware.ts           # Auth session refresh
│   ├── api/
│   │   ├── coingecko.ts            # fetchHistoricalPrice(), fetchCurrentPrices()
│   │   ├── frankfurter.ts          # fetchExchangeRate()
│   │   ├── ipapi.ts                # detectUserCurrency() — client-side, localStorage cached
│   │   └── restcountries.ts        # fetchCurrencies() — client-side, localStorage cached
│   └── utils/
│       ├── coins.ts                # TOP_20_COINS constant, coin brand colors
│       ├── currency.ts             # formatAmount(), getCurrencySymbol()
│       ├── csv.ts                  # generateCSV() for report export
│       └── dates.ts                # formatDate(), getTaxPeriods()
└── middleware.ts                   # Protect /dashboard, /payments, /reports, /settings
```

## Top 20 Coins (`src/lib/utils/coins.ts`)

```ts
export const TOP_20_COINS = [
  { id: 'bitcoin',       symbol: 'BTC', name: 'Bitcoin',     color: '#F7931A' },
  { id: 'ethereum',      symbol: 'ETH', name: 'Ethereum',    color: '#627EEA' },
  { id: 'solana',        symbol: 'SOL', name: 'Solana',      color: '#9945FF' },
  { id: 'usd-coin',      symbol: 'USDC',name: 'USD Coin',    color: '#2775CA' },
  { id: 'tether',        symbol: 'USDT',name: 'Tether',      color: '#26A17B' },
  { id: 'binancecoin',   symbol: 'BNB', name: 'BNB',         color: '#F3BA2F' },
  { id: 'ripple',        symbol: 'XRP', name: 'XRP',         color: '#346AA9' },
  { id: 'cardano',       symbol: 'ADA', name: 'Cardano',     color: '#0033AD' },
  { id: 'dogecoin',      symbol: 'DOGE',name: 'Dogecoin',    color: '#C2A633' },
  { id: 'matic-network', symbol: 'MATIC',name:'Polygon',     color: '#8247E5' },
  { id: 'chainlink',     symbol: 'LINK',name: 'Chainlink',   color: '#375BD2' },
  { id: 'litecoin',      symbol: 'LTC', name: 'Litecoin',    color: '#BFBBBB' },
  { id: 'avalanche-2',   symbol: 'AVAX',name: 'Avalanche',   color: '#E84142' },
  { id: 'polkadot',      symbol: 'DOT', name: 'Polkadot',    color: '#E6007A' },
  { id: 'uniswap',       symbol: 'UNI', name: 'Uniswap',     color: '#FF007A' },
  { id: 'cosmos',        symbol: 'ATOM',name: 'Cosmos',      color: '#2E3148' },
  { id: 'stellar',       symbol: 'XLM', name: 'Stellar',     color: '#14B6E7' },
  { id: 'monero',        symbol: 'XMR', name: 'Monero',      color: '#FF6600' },
  { id: 'tron',          symbol: 'TRX', name: 'TRON',        color: '#EB0029' },
  { id: 'filecoin',      symbol: 'FIL', name: 'Filecoin',    color: '#0090FF' },
]
```

## Tailwind Config (`tailwind.config.ts`)

```ts
theme: {
  extend: {
    colors: {
      primary: '#1D4ED8',
      bg: '#F8FAFC',
      surface: '#FFFFFF',
      border: '#E2E8F0',
      'text-primary': '#0F172A',
      'text-secondary': '#64748B',
      accent: '#7C3AED',
      success: '#10B981',
      error: '#EF4444',
      warning: '#F59E0B',
    },
    fontFamily: {
      sans: ['Inter', 'sans-serif'],
      mono: ['JetBrains Mono', 'monospace'],
    },
    borderRadius: {
      sm: '4px', md: '8px', lg: '12px', full: '9999px',
    },
    transitionDuration: {
      fast: '120ms', normal: '200ms', slow: '350ms',
    },
  },
}
```

## API Integration Plan

### `GET /api/price?coin=ethereum&date=15-12-2025`
1. Check `price_cache` in Supabase for `(coin_id, date)` — return immediately if found
2. Call `https://api.coingecko.com/api/v3/coins/{coin}/history?date={date}&localization=false`
3. Extract `market_data.current_price.usd`
4. Insert into `price_cache` (coin_id, date, price_usd)
5. Return `{ price_usd: number }`
6. On CoinGecko error: return `{ error: 'price_unavailable' }` — client shows "price pending" state

### `GET /api/rate?from=USD&to=EUR&date=2025-12-15`
1. Check `rate_cache` in Supabase for `(date, from, to)` — return if found
2. Call `https://api.frankfurter.app/{date}?from={from}&to={to}`
3. Extract `rates[to]`
4. Insert into `rate_cache`
5. Return `{ rate: number }`
6. On Frankfurter error: return `{ rate: 1, currency: 'USD', fallback: true }` — client shows USD with note

### `GET /api/coins`
- Returns the `TOP_20_COINS` constant as JSON (no external call needed — static data)

### Client-side: ipapi.co
- `src/lib/api/ipapi.ts`: `detectUserCurrency()`
- Call `https://ipapi.co/json/`
- Extract `currency` field
- Cache in `localStorage` with key `ct_currency_detect` and TTL 24h
- On failure: return `'USD'`

### Client-side: REST Countries
- `src/lib/api/restcountries.ts`: `fetchCurrencies()`
- Call `https://restcountries.com/v3.1/all?fields=name,flag,currencies`
- Build map of `{ code: string → { name, symbol, flag } }`
- Cache in `localStorage` with key `ct_countries_data` indefinitely
- On failure: return hardcoded fallback of 20 common currencies with symbols

## Pages & Routes (Build Priority Order)

### 1. `/` — Landing Page
- **Sections:** Hero (headline + subheadline), live PaymentCalculator widget, feature list (3 bullets), pricing teaser, footer
- **PaymentCalculator:** CoinSelector + amount input + date picker → calls `/api/price` + `/api/rate` → shows fiat value card (200ms slide-in) → CTA "Save to ledger → Create free account"
- **No auth required.** Pre-filled defaults: BTC, today's date minus 30 days, currency auto-detected via ipapi.co

### 2. `/login` — Auth Page
- Two tabs: Sign In / Sign Up
- Email + password fields (Supabase `signInWithPassword` / `signUp`)
- On success: redirect to `/dashboard`
- On sign-up: if a pending payment was in sessionStorage (from calculator), save it after auth

### 3. `/dashboard` — Income Overview (auth required)
- **Period tabs:** This Month | This Quarter | This Year
- **Stats row:** Total Income (fiat, JetBrains Mono), Payment Count, Top Coin
- **IncomeChart:** Recharts `BarChart` — monthly income bars, last 6 months
- **Recent payments:** 5 most recent, compact table rows
- **Free tier banner:** "X of 10 payments used this month"
- Data fetched server-side from Supabase

### 4. `/payments` — Payment Ledger (auth required)
- **PaymentTable:** all payments, sortable by date (default desc)
- **Search:** client-side filter on coin name + client name
- **Filter:** coin dropdown (all coins in user's ledger)
- **Status badges:** "pending" (yellow) for payments awaiting price data
- Paginated: 25 per page

### 5. `/payments/new` — Add Payment (auth required)
- **PaymentForm** with:
  - CoinSelector (top 20, searchable)
  - Amount input (numeric, no negative)
  - Date picker (max = today, inline validation for future dates)
  - Optional: client name, note
- **Live preview:** as user fills in coin + amount + date, auto-fetches price and shows fiat value in real-time
- **Free tier guard:** if count ≥ 10 this month (free user), show UpgradeModal instead of form
- On save: POST to Supabase, redirect to `/payments`

### 6. `/reports` — Report Index (auth required)
- Period selector tabs: Monthly | Quarterly
- Month picker (dropdown of available months with payments)
- Quarter picker (Q1-Q4 + year dropdown)
- Shows selected report inline or "Select a period to view your report"

### 7. `/reports/[period]` — Report Detail (auth required)
- `period` format: `2025-12` (monthly) or `2025-Q4` (quarterly)
- **ReportSummary card:** total fiat income, payment count, date range
- **ReportByCoin table:** coin | payments | total fiat
- **ReportByMonth table** (quarterly only): month | payments | total fiat
- **Full payment list table**
- **"Export CSV" button:** calls `generateCSV()` → download `cointally-{period}-income-report.csv`
  - Columns: Date, Cryptocurrency, Crypto Amount, Exchange Rate (USD), Exchange Rate (Local), Local Currency Value, Client, Note
- Pending payments show "PENDING" in value column

### 8. `/settings` — Settings (auth required)
- Currency selector (CurrencySelector component, REST Countries powered)
- Tax year start month (dropdown: Jan–Dec)
- On save: upsert to `user_settings`, update localStorage cache, show success toast

### 9. `/pricing` — Pricing Page (no auth)
- Three column cards: Free / Pro ($12/mo) / Team ($29/mo, grayed out — v2)
- "Current plan" badge on active tier
- Annual billing toggle for Pro: shows $9/mo ($108/yr)
- CTA: "Get started free" (→ /login) and "Upgrade to Pro" (Stripe link — placeholder for v2)

## Data Flow

```
User inputs payment (coin + amount + date)
  → Client calls /api/price?coin=ethereum&date=15-12-2025
    → Supabase price_cache hit? → return cached
    → Miss: CoinGecko /coins/ethereum/history → insert cache → return price_usd
  → Client calls /api/rate?from=USD&to=EUR&date=2025-12-15
    → Supabase rate_cache hit? → return cached
    → Miss: Frankfurter /2025-12-15?from=USD&to=EUR → insert cache → return rate
  → Client computes: fiat_value = amount × price_usd × rate
  → User saves → Supabase INSERT payments (with fiat_value, rates, currency)

Dashboard load:
  → Server fetches payments from Supabase (filtered by user_id, RLS)
  → Aggregates by month/quarter/year in TypeScript
  → Passes to client components as props

Report export:
  → Client fetches payments for period from Supabase
  → papaparse generates CSV blob → browser download
```

## Build Order (step-by-step)

1. `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-import-alias`
2. `npm install @supabase/supabase-js @supabase/ssr recharts date-fns papaparse @types/papaparse`
3. Update `tailwind.config.ts` with design tokens above + add Inter + JetBrains Mono via `next/font/google`
4. Create `.env.example` + `src/lib/supabase/client.ts` + `src/lib/supabase/server.ts`
5. Create `src/middleware.ts` — protect `/dashboard`, `/payments`, `/reports`, `/settings`
6. Apply Supabase schema migrations (4 tables: payments, price_cache, rate_cache, user_settings)
7. Create `src/lib/utils/coins.ts` (TOP_20_COINS constant)
8. Create `src/lib/utils/currency.ts` (`formatAmount`, `getCurrencySymbol`, locale formatting)
9. Create `src/lib/utils/dates.ts` (`formatDate`, `getTaxPeriods`, period label helpers)
10. Create `src/lib/utils/csv.ts` (`generateCSV` using papaparse)
11. Create `src/lib/api/coingecko.ts` (client-side helper that calls `/api/price`)
12. Create `src/lib/api/frankfurter.ts` (client-side helper that calls `/api/rate`)
13. Create `src/lib/api/ipapi.ts` (`detectUserCurrency` with localStorage cache)
14. Create `src/lib/api/restcountries.ts` (`fetchCurrencies` with localStorage cache + fallback)
15. Create API routes: `src/app/api/price/route.ts`, `/api/rate/route.ts`, `/api/coins/route.ts`
16. Build UI components (use `/frontend-design` skill): Button, Input, Card, Badge, Toast, Table, Skeleton
17. Build `src/app/layout.tsx` — fonts (Inter + JetBrains Mono via next/font), metadata, Supabase session provider, Toast container
18. Build `/` landing page + PaymentCalculator widget (CoinSelector + live price fetch)
19. Build `/login` page — sign-in + sign-up tabs
20. Build CoinSelector component (searchable dropdown from TOP_20_COINS)
21. Build CurrencySelector component (REST Countries powered, flag emoji + code)
22. Build PaymentForm component (coin + amount + date + optional fields + live preview)
23. Build `/payments/new` page (PaymentForm + free tier guard)
24. Build `/dashboard` page (use `/feature-dev` — stats row + IncomeChart + recent payments)
25. Build IncomeChart component (Recharts BarChart, monthly income, 6 months)
26. Build `/payments` page (PaymentTable + search + filter)
27. Build `/reports` and `/reports/[period]` pages (use `/feature-dev`)
28. Build ReportSummary, ReportByCoin, ReportByMonth components
29. Build UpgradeModal component (free tier limit reached)
30. Build `/settings` page
31. Build `/pricing` page
32. Wire navigation: sidebar for authenticated pages, header for public pages
33. Implement pending payment retry: `/api/price` called on dashboard load for pending payments, update status in Supabase
34. `npm run build` — fix all TypeScript errors

## Known Risks

1. **CoinGecko free tier CORS:** All calls must go through `/api/price` — never call CoinGecko from client directly.
2. **CoinGecko date format:** Endpoint expects `dd-mm-yyyy` (not ISO). The `date_received` stored in Supabase is ISO `YYYY-MM-DD` — conversion required in API route.
3. **Frankfurter weekend/holiday dates:** Frankfurter may return rates for the nearest previous business day. This is acceptable — document in comment.
4. **Free tier limit tracking:** Count payments by current calendar month per user. Server-side check in `/payments/new` POST handler, not just client guard.
5. **ipapi.co currency mismatch:** Some countries have non-Frankfurter currencies. Detect and fall back to USD if Frankfurter doesn't support the auto-detected currency.
6. **Supabase RLS on price_cache:** `price_cache` and `rate_cache` are shared (no user_id). Disable RLS on these two tables — they're public read, server-only write.

## Plugin Usage Notes

- **Builder:** Use `/feature-dev` for `/dashboard` page (stats aggregation + chart + recent payments) and `/reports/[period]` (complex aggregations + export)
- **Builder:** Use `/frontend-design` skill for `src/components/ui/` (Button, Input, Card, Badge, Toast) with the light-mode professional aesthetic from Section 5 — "precision, trustworthiness, clarity"
- **QA:** Run `silent-failure-hunter` on `src/app/api/price/route.ts` and `src/app/api/rate/route.ts` (both involve chained fetch + DB operations)
- **QA:** Run `code-reviewer` on `src/lib/utils/csv.ts` and payment aggregation logic in reports
- **Designer:** Aesthetic is light-first, financial/professional, cool blues — NOT crypto-bro. JetBrains Mono for all numbers. No gradients.

## Questions for Operator

None — spec is complete and unambiguous for v1 scope.
