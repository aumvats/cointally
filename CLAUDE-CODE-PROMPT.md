# Build Constraints — CoinTally

## Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (auth + database + row-level security)

## Design System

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
- **Cards:** #FFFFFF bg, #E2E8F0 border, 12px radius, 24px padding. No shadow at rest.
- **Amount display:** JetBrains Mono, right-aligned, 500 weight. Positive: #10B981. Negative: #EF4444. Neutral: #0F172A.
- **Crypto badges:** 28px height, 9999px radius, 12px horizontal padding. Coin brand color at 10% opacity bg with matching text.
- **Tables:** #FFFFFF bg, alternating rows #F8FAFC. Header: #F1F5F9 bg, 600-weight, 13px uppercase. Cell padding: 12px 16px.
- **Toasts:** Bottom-right. #FFFFFF bg, 8px radius, shadow. Colored left-border 3px. Auto-dismiss 3000ms.

## API Integrations

| API | Base URL | Auth | Rate Limit |
|-----|----------|------|------------|
| CoinGecko | `https://api.coingecko.com/api/v3` | None | 50 req/min |
| Frankfurter | `https://api.frankfurter.app` | None | Unlimited |
| ipapi.co | `https://ipapi.co` | None | 1,000 req/day |
| REST Countries | `https://restcountries.com/v3.1` | None | Unlimited |

### Caching Rules
- Historical crypto prices (CoinGecko): cached permanently in Supabase — a price on a past date never changes
- Current crypto prices: cached 60 seconds in-memory
- Historical exchange rates (Frankfurter): cached permanently in Supabase
- REST Countries data: cached in localStorage indefinitely
- ipapi.co result: cached in localStorage for 24 hours

### Rate Limit Strategy
- CoinGecko: server-side request queue throttled to 40 req/min (80% of limit)
- Bulk operations stagger requests with 1.5-second intervals
- All external API calls routed through Next.js API routes (never called directly from client)

## Build Rules
- npm run build MUST pass before you consider any agent done
- No placeholder content (lorem ipsum, "coming soon", fake data)
- No external images unless from a free CDN — use SVG icons
- Error states must be visible in the UI, not just console.log
- Mobile-responsive by default
- Auth must be email + password only (Supabase signInWithPassword and signUp) — no OAuth, no magic links
- After every fetch() call, always check res.ok BEFORE calling res.json()
- Never leave a catch block empty — log, re-throw, or explain why swallowing is safe
- Isolate localStorage.setItem() in its own inner try/catch, separate from outer fetch logic
- Never mix UTC and local date methods on the same Date object in the same operation
- All financial amounts displayed with JetBrains Mono font, right-aligned, 2 decimal places
- Currency symbols must respect locale (€1.234,56 for EUR in Germany, $1,234.56 for USD in US)

## v1 Scope Boundary

Build exactly these features — nothing more:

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
