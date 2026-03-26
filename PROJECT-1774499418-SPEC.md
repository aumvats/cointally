# CoinTally — Product Specification

> Turn crypto payments into tax-ready income reports. A micro-SaaS that converts cryptocurrency payments to local fiat currency values on the date received, building a complete income ledger for freelancers and small businesses.

---

## 1. Product Overview

CoinTally is a crypto income documentation tool for freelancers and small businesses that accept cryptocurrency as payment. Log a crypto payment — coin, amount, date received — and instantly see its fair market value in your local currency on that date, which is exactly what tax authorities require. Over time, the payment ledger becomes a complete income record with monthly, quarterly, and annual summaries exportable as CSV for accountants. The alternative is manually looking up historical crypto prices on CoinGecko, converting currencies on Google, and tracking it all in a spreadsheet — a 20-minute chore per payment that CoinTally reduces to 10 seconds. Existing tools (CoinTracker at $59/yr, Koinly at $49/yr) are designed for active traders tracking capital gains across exchange accounts; freelancers who simply receive crypto as income don't need exchange integrations, swap tracking, or capital gains calculations — they need a simple income log with accurate historical pricing.

---

## 2. Target Personas

### Persona 1: The Crypto Freelancer
- **Role:** Freelance developer, designer, or writer who accepts BTC/ETH/USDC from international clients
- **Core pain:** "Every month I spend 2 hours looking up historical crypto prices and manually building a spreadsheet so my accountant can file my taxes."
- **Price sensitivity:** Currently pays $0 (does it manually) or $49–$99/yr for CoinTracker/Koinly, which are 90% features they don't use. Would pay $9–$19/mo for something that just works for income tracking.
- **First "aha" moment:** Enters "0.5 ETH received on 2025-12-15" and instantly sees "$1,847.32 USD — that's what you report as income" with the exact exchange rate cited.

### Persona 2: The Small Agency Owner
- **Role:** Runs a 3–8 person agency (dev shop, design studio) that invoices some clients in crypto
- **Core pain:** "We have 15–30 crypto payments per month across 3 coins. Building the income report for our bookkeeper takes a full afternoon every quarter."
- **Price sensitivity:** Pays $50–$200/mo for accounting tools (QuickBooks, Xero). Would pay $19–$29/mo for something that eliminates the crypto income reconciliation step.
- **First "aha" moment:** Sees the quarterly report view — all 45 payments with fiat values, totals by coin, totals by month — and clicks "Export CSV" to send straight to the bookkeeper.

### Persona 3: The DAO Contributor
- **Role:** Part-time contributor to 1–3 DAOs, receives token payments on varying schedules
- **Core pain:** "I get paid in 4 different tokens from 3 different DAOs. At tax time I have no idea what my total income was in USD."
- **Price sensitivity:** Earns $1K–$5K/mo in crypto. Free tier suffices for small volumes; would upgrade at $9/mo once payments exceed 10/month.
- **First "aha" moment:** Dashboard shows total income across all tokens in one number — "You earned $12,847 this quarter" — when they had no idea of the aggregate.

---

## 3. API Integrations

### CoinGecko
- **Base URL:** `https://api.coingecko.com/api/v3`
- **Auth:** None
- **Rate limit:** 50 requests/minute (free tier)
- **Data provided:** Current and historical cryptocurrency prices in 60+ fiat currencies, coin metadata (name, symbol, icon), market data
- **Product usage:** Two primary endpoints: (1) `/simple/price?ids=bitcoin&vs_currencies=usd` for current price display on dashboard, (2) `/coins/{id}/history?date=dd-mm-yyyy` for fetching the fair market value of a crypto on the exact date a payment was received — this is the core product mechanic that powers accurate income reporting
- **Failure mode:** If CoinGecko is down, the payment form still accepts entries and saves them with a "price pending" status. A background job retries price lookups every 5 minutes for pending entries. Dashboard shows a yellow banner: "Some payments are awaiting price data — they'll update automatically." Cached prices (historical prices never change) serve repeat lookups instantly.

### Frankfurter
- **Base URL:** `https://api.frankfurter.app`
- **Auth:** None
- **Rate limit:** Unlimited
- **Data provided:** Exchange rates between 30+ fiat currencies, historical rates by date, time series
- **Product usage:** Converts CoinGecko's USD-denominated historical prices to the user's local currency using the exchange rate on the same date. Example: CoinGecko returns 0.5 ETH = $1,847 USD on Dec 15 → Frankfurter converts $1,847 USD → €1,702 EUR at the Dec 15 rate. Also powers the currency selector dropdown.
- **Failure mode:** If Frankfurter is down, prices display in USD (CoinGecko's native output) with a note: "Showing USD values — local currency conversion temporarily unavailable." Since historical rates are immutable, they are cached permanently after first fetch.

### ipapi.co
- **Base URL:** `https://ipapi.co`
- **Auth:** None
- **Rate limit:** 1,000 requests/day (free tier)
- **Data provided:** IP-to-location mapping including country, city, currency code, timezone
- **Product usage:** On first visit, auto-detects the user's country and local currency to pre-configure the currency selector. A user in Germany sees EUR by default; a user in Japan sees JPY. This eliminates a setup step from onboarding.
- **Failure mode:** If ipapi.co is unavailable, default to USD and show the currency selector prominently with a tooltip: "Select your local currency." The user can manually choose. This API is called once per new session and cached in localStorage.

### REST Countries
- **Base URL:** `https://restcountries.com/v3.1`
- **Auth:** None
- **Rate limit:** Unlimited
- **Data provided:** Country metadata including name, flag emoji/SVG, currencies, currency symbols, and formatting conventions
- **Product usage:** Populates the currency selector with country flags and proper currency names/symbols (e.g., "🇬🇧 GBP — British Pound Sterling"). Also provides currency symbol formatting for display (€, £, ¥, etc.) so amounts render correctly in the user's locale.
- **Failure mode:** If REST Countries is down, the currency selector shows currency codes without flags (e.g., "EUR" instead of "🇪🇺 EUR"). A hardcoded fallback list of the 20 most common currencies with symbols is bundled client-side.

### API Economics Check

**Free tier user (up to 10 payments/month):**
- CoinGecko: 10 historical lookups + 5 current price checks = 15 req/month
- Frankfurter: 10 date-specific conversions = 10 req/month
- ipapi.co: 1 req on first visit/month
- REST Countries: 1 req on first visit (cached indefinitely)
- **Total: ~27 API calls/month per free user**

**Pro tier user (up to 100 payments/month):**
- CoinGecko: 100 historical + 20 dashboard refreshes = 120 req/month
- Frankfurter: 100 conversions = 100 req/month
- ipapi.co: ~5 req/month
- REST Countries: cached, ~0 req/month
- **Total: ~225 API calls/month per pro user**

**Capacity at free API limits:**
- CoinGecko: 50 req/min = 2,160,000 req/month. With aggressive caching (historical prices cached permanently, current prices cached 60s), can serve 10,000+ Pro users.
- Frankfurter: Unlimited. No constraint.
- ipapi.co: 1,000 req/day = 30,000 req/month. With localStorage caching, can serve 30,000+ monthly active users.

**Conclusion:** All API free tiers provide massive headroom. No paid API tier needed at any scale achievable by a micro-SaaS.

---

## 4. Core User Flows

### Onboarding Flow (3 steps to value)

1. **Land + Enter first payment:** User arrives at landing page. A prominent input card says "Try it — enter a crypto payment." User selects a coin (BTC, ETH, SOL from a dropdown), enters amount (e.g., 0.5), and picks a date. No signup required.
2. **See instant result:** System fetches historical price from CoinGecko, converts to auto-detected local currency via Frankfurter, and displays: fiat value on that date, current fiat value, and gain/loss since receipt. This takes under 2 seconds.
3. **Save to ledger:** A prompt appears: "Save this payment to your ledger?" User signs up with email + password. Payment auto-saves to their new account. Redirected to dashboard showing their first payment.

### Flow 1: Log a Payment
1. User clicks "Add Payment" from dashboard or sidebar
2. User fills form: cryptocurrency (searchable dropdown), amount, date received, optional client name and note
3. System validates inputs (amount > 0, date not in future, coin recognized)
4. System fetches historical price and currency conversion
5. Payment card appears showing: fiat value at receipt, exchange rate, current value, gain/loss
6. User confirms — payment saved to ledger

### Flow 2: Generate Tax Report
1. User navigates to Reports page
2. Selects time period: month, quarter, or year
3. System aggregates all payments in that period: total income in local fiat, breakdown by cryptocurrency, breakdown by month
4. User reviews summary table and chart
5. User clicks "Export CSV" — downloads a file with columns: Date, Cryptocurrency, Amount, Exchange Rate, Fiat Value, Client (if provided)
6. User sends CSV to accountant or imports into tax software

---

## 5. Design System

CoinTally is a financial record-keeping tool. The design must communicate precision, trustworthiness, and clarity. Light mode default — financial data needs high contrast and readability. The palette is cool and professional, avoiding the neon-green "crypto bro" aesthetic.

```
Colors:
  primary:       #1D4ED8
  bg:            #F8FAFC
  surface:       #FFFFFF
  border:        #E2E8F0
  text-primary:  #0F172A
  text-secondary:#64748B
  accent:        #7C3AED
  success:       #10B981
  error:         #EF4444
  warning:       #F59E0B

Typography:
  heading-font:  Inter
  body-font:     Inter
  mono-font:     JetBrains Mono
  h1: 28px, weight 700
  h2: 22px, weight 600
  h3: 18px, weight 600
  body: 15px, line-height 1.6
  caption: 13px, line-height 1.4
  mono: 14px, weight 500 (for amounts, rates, crypto values)

Spacing:
  base-unit: 4px
  scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px

Border Radius:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px

Animation:
  fast:   120ms ease-out
  normal: 200ms ease-out
  slow:   350ms ease-out

Mode: light
```

### Component Specifications

- **Buttons:** Primary (#1D4ED8 fill, white text), Secondary (#FFFFFF fill, #E2E8F0 border, #0F172A text), Ghost (transparent, #64748B text). All: 40px height, 8px radius, 500-weight text, 14px font.
- **Inputs:** #FFFFFF bg, #E2E8F0 border, #0F172A text. 40px height, 8px radius. Focus: #1D4ED8 border + `0 0 0 3px rgba(29, 78, 216, 0.12)` ring.
- **Cards:** #FFFFFF bg, #E2E8F0 border, 12px radius, 24px padding. No shadow at rest. On hover (interactive cards only): `0 1px 3px rgba(0, 0, 0, 0.06)`.
- **Amount display:** JetBrains Mono, right-aligned, 500 weight. Positive values: #10B981. Negative values: #EF4444. Neutral: #0F172A.
- **Crypto badges:** 28px height, 9999px radius, 12px horizontal padding. Each coin gets its brand color as 10% opacity background with matching text (BTC: #F7931A, ETH: #627EEA, SOL: #9945FF, USDC: #2775CA).
- **Tables:** #FFFFFF bg, alternating rows #F8FAFC. Header row: #F1F5F9 bg, 600-weight text, 13px uppercase. Cell padding: 12px 16px. Column borders: none. Row borders: #E2E8F0 bottom.
- **Toasts:** Bottom-right positioned. #FFFFFF bg, 8px radius, `0 4px 12px rgba(0, 0, 0, 0.08)` shadow. Colored left-border 3px (green/red/amber). Auto-dismiss 3000ms.

---

## 6. Routes

| Path | Page Name | Auth Required | Description |
|------|-----------|:------------:|-------------|
| `/` | Landing | No | Marketing page with live "try it" payment calculator, value prop, pricing |
| `/login` | Login | No | Email + password sign in / sign up form |
| `/dashboard` | Dashboard | Yes | Income overview: totals by period, recent payments, income trend chart |
| `/payments` | Payment Log | Yes | Full payment history table with search, filter by coin/date, sort |
| `/payments/new` | Add Payment | Yes | Payment entry form with instant fiat value calculation |
| `/reports` | Reports | Yes | Monthly, quarterly, annual income reports with export |
| `/reports/:period` | Report Detail | Yes | Specific period breakdown with per-coin and per-month tables |
| `/settings` | Settings | Yes | Local currency, tax year start month, account preferences |
| `/pricing` | Pricing | No | Plan comparison with upgrade CTA |

---

## 7. Pricing

### Free Tier — $0/month
- **10 payments per month**
- Top 20 cryptocurrencies supported
- Auto-detected local currency
- Monthly income summary view
- CSV export (monthly reports)
- 90-day payment history
- **Who it's for:** DAO contributors, freelancers with occasional crypto payments
- **Upgrade trigger:** 11th payment in a month shows modal: "You've hit the free limit. Upgrade to Pro for unlimited payments."

### Pro Tier — $12/month
- **Unlimited payments per month**
- 200+ cryptocurrencies supported
- Full history (unlimited retention)
- Monthly, quarterly, and annual reports
- CSV and JSON export
- Custom client/project tags for payment categorization
- Bulk payment import via CSV upload
- Priority data refresh (prices fetched immediately, no queue)
- **Who it's for:** Freelancers with regular crypto income, small agencies
- **Annual billing:** $9/month ($108/year — 2 months free)

### Team Tier — $29/month
- Everything in Pro
- Up to 5 team members
- Shared payment ledger with role-based access
- Consolidated team income reports
- Multi-wallet labeling (e.g., "Alice's wallet", "Bob's wallet")
- Report scheduling (email monthly summary automatically)
- **Who it's for:** Small agencies and studios with multiple people receiving crypto
- **Annual billing:** $24/month ($288/year — 2 months free)

---

## 8. Key User Flows (Detailed)

### Flow 1: First Visitor → First Payment Logged

1. User lands on `/` — sees headline: "Turn crypto payments into tax-ready income reports"
2. Below the fold: a live payment calculator card with coin dropdown (BTC pre-selected), amount input, and date picker
3. User enters: 0.5 ETH, 2025-12-15
4. System calls CoinGecko `/coins/ethereum/history?date=15-12-2025` → gets USD price
5. System calls ipapi.co to detect user's country → gets currency code (e.g., EUR)
6. System calls Frankfurter `/2025-12-15?from=USD&to=EUR` → converts to local currency
7. Result card slides in (200ms ease-out): "0.5 ETH on Dec 15, 2025 = €1,702.18 (at €3,404.36/ETH)"
8. Below result: "Current value: €1,891.04 — Unrealized gain: +€188.86 (+11.1%)"
9. CTA button: "Save to your ledger — Create free account"
10. User clicks → `/login` page with sign-up form (email + password)
11. After signup → redirected to `/dashboard` with the payment pre-saved
12. Toast: "Payment saved! You have 9 free entries remaining this month."

**Error states:**
- CoinGecko timeout (>3s): Skeleton loader for 3s, then: "Price lookup is taking longer than expected. Try again in a moment." Retry button shown.
- Coin not found: "We don't have pricing data for this token. You can enter the fiat value manually." Manual override input appears.
- Future date entered: Inline validation error: "Date must be today or earlier."
- ipapi.co fails: Currency selector defaults to USD with a note: "We couldn't detect your currency — select it here."

### Flow 2: Log a Batch of Payments

1. User navigates to `/payments/new`
2. Selects "Bulk Import" tab (Pro feature — free users see upgrade prompt)
3. Downloads CSV template with columns: coin, amount, date, client (optional), note (optional)
4. Fills in 15 payments in spreadsheet
5. Uploads CSV file
6. System validates each row: checks coin exists, amount is positive, date is valid
7. Validation summary: "15 payments found. 14 valid, 1 error (row 7: unknown coin 'BONK2')"
8. User fixes or skips the error row
9. Clicks "Import 14 Payments"
10. Progress bar fills as each payment's historical price is fetched (staggered to respect rate limits)
11. Completion: "14 payments imported. Total value: €8,341.22"
12. Redirected to `/payments` showing all new entries highlighted

**Error states:**
- CSV format invalid: "This file doesn't match the expected format. Download the template and try again."
- Rate limit approached: Imports are queued and processed at 40 req/min (below CoinGecko's 50 limit). User sees: "Processing 14 payments... (3 of 14 complete)"
- Duplicate detection: "Payment of 0.5 ETH on Dec 15 already exists. Skip or add anyway?"

### Flow 3: Generate and Export Quarterly Tax Report

1. User navigates to `/reports`
2. Sees period selector: Monthly | Quarterly | Annual
3. Selects "Q4 2025" from the quarterly dropdown
4. System aggregates all payments from Oct 1 — Dec 31, 2025
5. Report renders with four sections:
   - **Summary card:** Total income: €12,847.32 from 34 payments
   - **By cryptocurrency table:** ETH: €7,102.40 (18 payments), BTC: €4,231.88 (12 payments), SOL: €1,513.04 (4 payments)
   - **By month table:** Oct: €3,201.44, Nov: €4,892.11, Dec: €4,753.77
   - **Full payment list:** All 34 payments with date, coin, amount, exchange rate, fiat value
6. User clicks "Export CSV"
7. Browser downloads `cointally-q4-2025-income-report.csv`
8. Columns: Date, Cryptocurrency, Crypto Amount, Exchange Rate (USD), Exchange Rate (Local), Local Currency Value, Client, Note

**Error states:**
- No payments in period: "No payments found for Q4 2025. Log your first payment to generate reports."
- Some payments missing prices (pending): "2 of 34 payments are still awaiting price data. Export will include them with 'PENDING' in the value column."

---

## 9. Technical Constraints

### Performance Targets
- Landing page: first contentful paint under 1.5 seconds
- Payment price lookup (single): result displayed in under 2 seconds
- Dashboard load with 100 payments: under 1 second
- Report generation for 500 payments: under 3 seconds
- CSV export for 1,000 payments: under 2 seconds

### Data Handling
- **Client-side:** Currency detection (ipapi.co), country metadata (REST Countries cached in localStorage), payment form validation, CSV generation for export, chart rendering
- **Server-side (API routes):** CoinGecko price fetching (to protect from CORS and enable server-side caching), Frankfurter rate fetching, payment CRUD operations against Supabase
- **Caching strategy:** Historical crypto prices cached permanently in Supabase (a price on a past date never changes). Current prices cached for 60 seconds in memory. Currency rates for past dates cached permanently. REST Countries data cached in localStorage indefinitely. ipapi.co result cached in localStorage for 24 hours.

### Rate Limit Strategy
- **CoinGecko (50 req/min):** Server-side request queue with 40 req/min throttle (80% of limit, leaving headroom). Bulk imports stagger requests with 1.5-second intervals. Historical prices cached in database — a price is fetched once per coin-per-date, then served from cache for all users.
- **ipapi.co (1,000 req/day):** Called once per new visitor session, result cached in localStorage for 24 hours. At 1,000 new visitors/day, this scales to 30,000 monthly unique visitors before any concern.

### Persistence
- **Supabase:** User accounts, payment records, cached price data, user settings (currency, tax year)
- **localStorage:** Currency preference, country data (REST Countries cache), ipapi.co result, UI preferences
- **No data in cookies or session storage**

### Security
- All API calls to CoinGecko and Frankfurter routed through Next.js API routes (no external API keys exposed to client, though these APIs need no keys)
- Supabase Row Level Security enabled — users can only read/write their own payments
- Payment amounts and financial data encrypted at rest via Supabase's default encryption
- No financial data logged to console in production

---

## 10. v1 vs v2 Scope

### v1 — Build This
- Landing page with live payment calculator (no auth required to try)
- Email + password authentication via Supabase
- Add single payment: coin selector (top 20 coins), amount, date, optional client name
- Historical price lookup via CoinGecko + currency conversion via Frankfurter
- Auto-detect local currency via ipapi.co
- Manual currency selector with flag icons (REST Countries)
- Payment ledger page with search and filter by coin
- Dashboard with total income (month/quarter/year), recent payments, income by coin chart
- Monthly and quarterly report views
- CSV export for reports
- Settings page: currency preference, tax year start month
- Free tier (10 payments/month) + Pro tier ($12/month, unlimited payments)
- Mobile-responsive layout
- All prices cached server-side to minimize API calls

### v2 — Deferred
- Bulk CSV import for payments
- Annual report view with year-over-year comparison
- JSON export format
- 200+ cryptocurrencies (v1 ships with top 20)
- Custom client/project tags and filtering
- Team tier with shared ledger and role-based access
- Report scheduling (automated email delivery)
- Multi-wallet labeling
- Payment editing and deletion with audit trail
- Dark mode toggle
- Gain/loss tracking page (not tax advice — informational only)
- Public API for programmatic payment logging

### Scope Boundary
**v1 ships when:** A user can sign up, log crypto payments, see accurate fiat values on receipt dates in their local currency, view income summaries, and export a CSV report. The landing page calculator works without auth.

**v2 begins when:** 50+ users have logged payments and at least 10 have exported a report — validating that the core income-tracking mechanic delivers value before investing in bulk import, team features, and additional export formats.
