# Optimizer Notes — CoinTally

## Code Cleanup
- Removed redundant `formatCryptoAmount` branches (identical if/else)
- Removed unused exports: `getCoinBySymbol`, `getMonthLabel`
- Stripped 5 "QA: fixed" process-artifact comments; kept rationale where non-obvious
- Improved `coingecko.ts` date format comment to warn callers about required conversion
- Improved `LoginForm.tsx` redirect comment to describe the security intent

## Performance
- Images optimized: 0 (no images in app — all SVG icons inline)
- Dynamic imports added: 1 (recharts via `next/dynamic` in DashboardClient, ssr: false)
- Server Components converted: 0 (already correct — only interactive components use `'use client'`)
- Font optimization: ✅ (`next/font/google` for Inter + JetBrains Mono)

## SEO
- Root metadata: ✅ (title template, description, keywords, OpenGraph, Twitter cards)
- Per-page titles: ✅ (all 9 routes have metadata — server pages via `export const metadata`, client pages via layout.tsx)
- OG tags: ✅
- Sitemap: ✅ (`src/app/sitemap.ts` — public routes only)
- Robots: ✅ (`src/app/robots.ts` — allows `/`, disallows `/api/`, `/dashboard/`, `/payments/`, `/settings/`)
- Favicon: ✅ (pre-existing `src/app/favicon.ico`)

## Accessibility
- Semantic HTML: ✅ (proper `<main>`, `<nav>`, `<header>`, `<footer>`, `<section>` throughout)
- ARIA labels: ✅ (hamburger menu `aria-label`, pricing toggle `role="switch"` + `aria-checked` + `aria-label`, coin selector `aria-expanded` + `aria-haspopup` + search `aria-label`)
- Keyboard nav: ✅ (focus rings on all interactive elements, tab order logical)
- Color contrast: ✅ (spec colors meet 4.5:1 minimum — #0F172A on #F8FAFC, #64748B on #FFFFFF)

## Error Handling
- Global error boundary: ✅ (`src/app/error.tsx` — "Something went wrong" + Try again button)
- 404 page: ✅ (`src/app/not-found.tsx` — branded 404 with Back to home link)
- Loading UI: ✅ (`src/app/loading.tsx` — spinner with "Loading..." text)
- API fallbacks: ✅ (pre-existing: CoinGecko → "price pending", Frankfurter → USD fallback, ipapi → USD default, REST Countries → 20 hardcoded currencies)

## Deployment Ready
- .env.example complete: ✅ (both variables with descriptions)
- README exists: ✅ (project name, description, setup instructions, env vars, tech stack, spec link)
- Build passes: ✅

## Build Output
- Total pages: 16 (9 static, 7 dynamic)
- Build time: ~6 seconds (compile 2.6s + TypeScript 3.0s + static gen 0.1s)
- Any warnings: middleware deprecation (cosmetic — `middleware` → `proxy` convention in Next.js 16; functional, not a build error)

## Agent Reports Summary

### Code Simplifier
- Found 14 items: duplicated `getSupabase()` in API routes, duplicated protected paths list in 3 places, duplicated sign-out logic in Nav, redundant `formatCryptoAmount` branches (fixed), unused exports (fixed), trivial `DashboardClient` wrapper (kept — needed for dynamic import boundary), repeated auth+settings boilerplate, two imports from `next/navigation` that could merge
- **Fixed**: redundant branches, unused exports. Others are minor refactoring opportunities for future work.

### Comment Analyzer
- Found 1 critical issue: `coingecko.ts` date format comment was technically correct but misleading (fixed)
- Found 5 "QA: fixed" process comments to strip (fixed)
- Found JSX section label comments (kept — borderline, provide navigation value in larger files)
- Positive: timezone bug explanation, open redirect comment, catch block annotations

### Code Reviewer
- Found 3 critical issues: free-tier limit client-side only (documented in QA-REPORT, architectural gap), API routes use anon key for cache (by design — cache tables have no RLS), `NewPaymentGuard` dismissable modal (documented in QA-REPORT)
- Found 5 important issues: restcountries cache has no TTL, `formatCryptoAmount` dead code (fixed), `coin` parameter not validated against coin list, `userId` passed as client prop, date params not validated
- **Not fixed** (out of scope for optimizer): security/architectural issues already documented in QA-REPORT
