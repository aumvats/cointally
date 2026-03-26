# CoinTally

Turn crypto payments into tax-ready income reports. A micro-SaaS that converts cryptocurrency payments to local fiat currency values on the date received, building a complete income ledger for freelancers and small businesses.

## Setup

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project with the required tables (see `IMPLEMENTATION-PLAN.md` for schema)

### Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Required variables:

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Build

```bash
npm run build
npm start
```

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS v4
- **Database & Auth:** Supabase
- **Charts:** Recharts
- **APIs:** CoinGecko (crypto prices), Frankfurter (fiat rates), ipapi.co (geolocation), REST Countries (currency metadata)

## Spec

See [PROJECT-1774499418-SPEC.md](./PROJECT-1774499418-SPEC.md) for the full product specification.
