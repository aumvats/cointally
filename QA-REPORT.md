# QA Report — CoinTally

## Build Status
- Before QA: ✅ PASS
- After QA: ✅ PASS

---

## Bugs Found & Fixed

1. **[src/lib/utils/dates.ts:11]** — Timezone bug in `toCoingeckoDate`: `parseISO()` returns midnight **local** time, then `getUTCDate()`/`getUTCMonth()`/`getUTCFullYear()` would yield the **previous** calendar day for users in UTC+ timezones (e.g., UTC+5:30 India). This means the wrong CoinGecko historical price would be fetched for most of the world. → Fixed by replacing the `parseISO` + UTC date method approach with a direct string split: `isoDate.split('-')` → `dd-mm-yyyy`. No timezone conversion needed for a date-only string.

2. **[src/app/login/LoginForm.tsx:14]** — Open redirect vulnerability: the `redirect` query parameter was passed directly to `router.push()` with no validation. A crafted URL like `/login?redirect=https://evil.com` would redirect users to an attacker-controlled site after successful login. → Fixed by validating the redirect path starts with `/` and does not start with `//` (protocol-relative URL attack); falls back to `/dashboard` if invalid.

3. **[src/lib/types.ts:22]** — `UserSettings.tax_year_start_month` typed as `number` with no range constraint, allowing values like `0`, `13`, or `999` to pass TypeScript checks silently. An out-of-range value would silently corrupt tax-period date calculations. → Fixed by adding `type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12` and updating the field type. Updated `SettingsForm.tsx` select handler to use `as Month` cast (safe because the select options are hardcoded 1–12).

4. **[src/lib/utils/coins.ts:8]** — `TOP_20_COINS` was a mutable exported `Coin[]` array. Any consuming module could push to it or mutate entries (e.g., `TOP_20_COINS[0].color = 'red'`) without any type error. → Fixed by changing to `readonly Coin[]`.

5. **[src/lib/utils/currency.ts:8]** — `FALLBACK_CURRENCIES` was a mutable exported `CurrencyInfo[]` array for the same reason. → Fixed by changing to `readonly CurrencyInfo[]` and updating the two fallback return sites in `restcountries.ts` (spread `[...FALLBACK_CURRENCIES]`) and the `useState` initializer in `CurrencySelector.tsx`.

6. **[src/app/pricing/page.tsx:86]** — Annual billing toggle (`<button>`) had no `role="switch"`, `aria-checked`, or `aria-label`. Screen readers would announce it as an unlabeled button, making the billing-period selector inaccessible. → Fixed by adding `role="switch"`, `aria-checked={annual}`, and `aria-label="Toggle annual billing"`.

---

## Bugs Found & NOT Fixed

1. **[src/app/payments/new/NewPaymentGuard.tsx, src/components/features/PaymentForm.tsx]** — Free-tier 10-payments/month limit is enforced client-side only. The Supabase insert in `PaymentForm.tsx` goes directly from the browser client. A user with developer tools knowledge can bypass the UI guard and insert more than 10 payments. Server-side enforcement requires a dedicated `/api/payments` POST route — an architectural change outside the scope of QA bug-fixing. Noted in the spec's Known Risks section as "Server-side check in `/payments/new` POST handler, not just client guard." → Documented; not fixed (architectural gap, not a runtime crash).

2. **[src/app/api/price/route.ts, src/app/api/rate/route.ts, src/lib/api/*.ts]** — All catch blocks are empty (no logging). Silent-failure-hunter identified 14 issues: every error caught in cache reads, cache writes, external fetch failures, and client-side API wrappers is discarded with no `console.error` or `console.warn`. This makes production debugging very difficult. Examples: a misconfigured `NEXT_PUBLIC_SUPABASE_ANON_KEY` would silently bypass the cache forever; a CoinGecko 429 rate-limit is indistinguishable from a DNS failure. → Documented; not fixed (adding logging to 14+ catch blocks would be a widespread change that touches every API file; no logging infrastructure currently exists in the project; recommended as a follow-up before production launch).

3. **[src/lib/types.ts: Payment]** — `Payment` type permits `{ status: 'active', fiat_value: null }` — the status/nullable-fields invariant is not enforced at the type level. All callers independently re-check `p.fiat_value != null` rather than trusting `p.status`. Converting to a discriminated union is the correct fix but is a non-trivial refactor. → Documented; not fixed (type design debt, all callers already defensive-check correctly, no runtime bug).

4. **[src/lib/types.ts: RateResult]** — `fallback?: boolean` optional field collapses a semantically distinct state (USD fallback, rate=1) into the success branch. → Documented; not fixed (no runtime bug, callers handle it correctly).

5. **[src/app/api/price/route.ts, src/app/api/rate/route.ts]** — `/api/price` and `/api/rate` routes are publicly accessible (not covered by middleware matcher). They use the anon key for Supabase cache writes. If Supabase RLS is disabled on `price_cache`/`rate_cache` (as the implementation plan recommends), anyone can trigger cache writes. The cache data always originates from CoinGecko/Frankfurter (not from the caller), so direct cache poisoning is not possible via these routes. However, unauthenticated external callers could exhaust CoinGecko rate limits. Intentionally public routes per spec (landing page calculator works without auth). → Documented; not fixed (by design — public APIs, no user data at risk).

6. **[src/components/features/PaymentForm.tsx:101]** — `user_id` is passed as a React prop from the server component and included in the client-side Supabase insert. A determined user could tamper with the prop in devtools. Mitigation: the `payments` table RLS policy (`auth.uid() = user_id`) should reject inserts where `user_id` doesn't match the authenticated session. This requires the RLS policy from the schema to be applied correctly. → Documented; not fixed (requires schema migration with correct RLS policy, not a code bug).

---

## Route Status

| Route | File Exists | Valid Export | Loading State | Error State | Empty State |
|-------|-------------|--------------|---------------|-------------|-------------|
| `/` | ✅ | ✅ | ✅ (Skeleton) | ✅ (error msg + retry) | N/A |
| `/login` | ✅ | ✅ | ✅ (Button loading) | ✅ (inline error) | N/A |
| `/dashboard` | ✅ | ✅ | N/A (SSR) | N/A (redirect) | ✅ (empty payments) |
| `/payments` | ✅ | ✅ | N/A (SSR) | N/A (redirect) | ✅ (empty table msg) |
| `/payments/new` | ✅ | ✅ | ✅ (Button loading) | ✅ (error banner) | N/A |
| `/reports` | ✅ | ✅ | N/A (static) | N/A | ✅ (empty msg) |
| `/reports/[period]` | ✅ | ✅ | N/A (SSR) | ✅ (empty card) | ✅ ("No payments") |
| `/settings` | ✅ | ✅ | ✅ (Button loading) | ✅ (toast error) | N/A |
| `/pricing` | ✅ | ✅ | N/A (static) | N/A | N/A |

---

## API Status

| API | Reachable Check | Error Handling | Keys from ENV |
|-----|----------------|----------------|---------------|
| CoinGecko (via `/api/price`) | ✅ | ✅ (returns `price_unavailable`, 502) | N/A (no key needed) |
| Frankfurter (via `/api/rate`) | ✅ | ✅ (fallback to USD rate=1) | N/A (no key needed) |
| Supabase (price_cache, rate_cache) | ✅ | ✅ (cache miss is non-fatal) | ✅ `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| ipapi.co (client-side) | ✅ | ✅ (falls back to USD) | N/A (no key needed) |
| REST Countries (client-side) | ✅ | ✅ (falls back to 20 hardcoded currencies) | N/A (no key needed) |

---

## Security

- [x] No hardcoded secrets (`sk_live`, `sk_test`, `api_key=`) — scan found nothing
- [x] `.env*` in `.gitignore` (line 34)
- [x] Server keys not exposed to client (only `NEXT_PUBLIC_` Supabase keys used, which is correct for SSR client auth)
- [x] No raw HTML injection via unsafe DOM methods anywhere in the codebase
- [x] Open redirect vulnerability in LoginForm **fixed** (see Bugs Fixed #2)
- [x] All CoinGecko calls go through server-side `/api/price` route (no client-side CORS issue)

---

## Type Design Scores

| Type | Encapsulation | Invariant Expression | Usefulness | Enforcement | Status |
|------|--------------|---------------------|------------|-------------|--------|
| `Payment` | 3/10 | 3/10 | 6/10 | 2/10 | ⚠️ Type debt (discriminated union recommended) |
| `UserSettings` | 2→5/10 | 2→8/10 | 5/10 | 2→7/10 | ✅ Fixed (`Month` type added) |
| `PriceResult` | 5/10 | 7/10 | 8/10 | 7/10 | ✅ Acceptable |
| `RateResult` | 5/10 | 4/10 | 6/10 | 4/10 | ⚠️ Type debt (`fallback` flag design) |
| `Coin` | 4→6/10 | 3/10 | 6/10 | 4→7/10 | ✅ Fixed (`readonly` array) |
| `PeriodInfo` | 4/10 | 3/10 | 6/10 | 5/10 | ℹ️ Minor debt, factory functions safe |
| `CurrencyInfo` | 4→6/10 | 4/10 | 7/10 | 5→7/10 | ✅ Fixed (`readonly` array) |

---

## Deployment Blockers

- [ ] **`.env.local` is MISSING** — The app will build successfully but fail at runtime. Supabase auth, price caching, and rate caching all require `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to be set. The app has graceful degradation (API routes work without Supabase for live CoinGecko/Frankfurter calls) but authenticated pages will error.
- [x] No `localhost` URLs in production code paths (scan passed — zero hits)
- [x] No placeholder fallbacks (`|| "placeholder"`) in env reads (scan passed — zero hits)
- [x] All `process.env.*` references in `src/` are documented in `.env.example` (only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` used, both in `.env.example`)
- [x] No silent API client stubs (`createClient` in API routes returns `null` when env vars absent; callers skip cache gracefully — no silent stub pattern)

**Required before deploying:**
```
NEXT_PUBLIC_SUPABASE_URL=<your-supabase-project-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
```
Also apply the Supabase schema migrations from `IMPLEMENTATION-PLAN.md` (4 tables: `payments`, `price_cache`, `rate_cache`, `user_settings`).

---

## Notes

- **Middleware deprecation warning**: Next.js 16 warns that the `middleware` file convention is deprecated in favor of `proxy`. Auth protection works correctly via the current `middleware.ts` — this is a cosmetic warning, not a runtime failure. Flagged in BUILDER-NOTES.md.
- **Logging gap**: No logging infrastructure exists. All 14 API/cache catch blocks swallow errors silently. Recommend adding `console.error` calls (at minimum) before production launch.
- **Free-tier bypass**: The 10-payments/month limit is client-side only. A server-side API route for payment inserts is needed for enforcement.

---

## Verdict

**FAIL** — `.env.local` is missing, making the app non-functional at runtime despite a passing build.

Once `.env.local` is populated with valid Supabase credentials and the database schema is applied, all core features are correctly implemented and the build is clean. The verdict should be re-evaluated as **PASS** after the operator provisions the Supabase environment.
