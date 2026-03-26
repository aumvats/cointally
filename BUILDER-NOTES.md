# Builder Agent Notes

## Build Status
- npm run build: PASS
- Pages built: `/` (Landing), `/login`, `/dashboard`, `/payments`, `/payments/new`, `/reports`, `/reports/[period]`, `/settings`, `/pricing`
- Core feature working: YES (payment calculator, price lookup, currency conversion, CSV export)

## Architecture Decisions
- Next.js 16 (latest) with App Router, Tailwind v4 (CSS-based theme config via `@theme inline`)
- Supabase clients lazy-initialized in API routes to allow build without env vars
- Login page uses Suspense boundary for `useSearchParams()` (Next.js 16 requirement)
- Middleware warns about deprecation (`middleware` → `proxy` convention in Next.js 16) — functional but may need migration

## Pages Built (9 total)
1. `/` — Landing with live PaymentCalculator (no auth)
2. `/login` — Sign in / Sign up tabs (Supabase email+password)
3. `/dashboard` — Income stats (month/quarter/year), income chart (6mo), recent payments
4. `/payments` — Full payment ledger with search, coin filter
5. `/payments/new` — Add payment form with live fiat preview, free tier guard (10/month)
6. `/reports` — Period selector (monthly/quarterly)
7. `/reports/[period]` — Report detail with summary, by-coin, by-month tables, CSV export
8. `/settings` — Currency preference, tax year start month
9. `/pricing` — Free/Pro/Team plan cards with annual toggle

## Deferred / Skipped (per spec v2)
- Bulk CSV import for payments
- Annual report view
- JSON export format
- 200+ cryptocurrency support (v1 ships with top 20)
- Custom client/project tags
- Team tier (shown as "Coming soon" on pricing page)
- Report scheduling
- Payment editing/deletion
- Dark mode
- Gain/loss tracking page
- Public API
- Stripe payment integration (Pro upgrade CTA is placeholder)

## Known Issues
- Middleware deprecation warning: Next.js 16 recommends `proxy` instead of `middleware`. Auth protection works via middleware currently — may need migration for future Next.js versions.
- Supabase tables (payments, price_cache, rate_cache, user_settings) must be created via migration before the app is fully functional. Schema SQL is in IMPLEMENTATION-PLAN.md.
- Without Supabase env vars, auth-protected pages will error at runtime (build passes since API routes handle missing vars gracefully, but SSR pages depend on Supabase for data).

## API Status
- CoinGecko: Integrated via `/api/price` route with Supabase caching. No auth key needed.
- Frankfurter: Integrated via `/api/rate` route with Supabase caching. No auth key needed.
- ipapi.co: Client-side with localStorage cache (24h TTL). Falls back to USD.
- REST Countries: Client-side with localStorage cache (indefinite). Falls back to 20 hardcoded currencies.
