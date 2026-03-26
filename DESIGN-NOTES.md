# Design Notes — CoinTally

## Design System Applied
- Color tokens: ✅ All match spec (primary #1D4ED8, accent #7C3AED, success #10B981, error #EF4444, warning #F59E0B, etc.)
- Typography: ✅ Inter for headings + body, JetBrains Mono for amounts/rates. Fixed mono weight to 500 (font-medium) per spec.
- Spacing: ✅ 4px base unit respected throughout
- Border radii: ✅ sm 4px, md 8px, lg 12px, full 9999px via CSS custom properties
- Animations: ✅ Fast 120ms, normal 200ms, slow 350ms — all ease-out

## Changes Made

1. **src/app/globals.css** — Added animation keyframes (fadeIn, fadeInUp, scaleIn, shimmer) and stagger utility classes (.stagger-1 through .stagger-6) for page entrance animations. Added primary-hover and primary-active color tokens.

2. **src/components/ui/Button.tsx** — Fixed focus ring from `ring-2 ring-primary/20` to `ring-3 ring-primary/12` per spec. Changed `transition-colors` to `transition-all` to support scale. Added `active:scale-[0.98]` pressed state to all variants. Added `hover:text-text-primary` to ghost variant.

3. **src/components/ui/Card.tsx** — Upgraded hover effect from flat shadow to `hover:shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:-translate-y-0.5` with `transition-all` for subtle lift on interactive cards.

4. **src/components/features/Navigation.tsx** — Added mobile hamburger menu with hamburger/X toggle icon, animated slide-down menu panel (`animate-[fadeIn_120ms]`), separate MobilePublicNav and MobileAuthNav components with tappable 44px+ touch targets. Made header sticky (`sticky top-0 z-40`). Added hover:bg-bg to auth nav links for better feedback.

5. **src/app/page.tsx (Landing)** — Added accent-colored "Crypto income tracking" pill badge above hero. Increased hero top padding for breathing room. Added staggered entrance animations (stagger-1 through stagger-4). Added colored icon containers to feature cards (primary, accent, success). Changed pricing teaser link to use animated arrow icon with group-hover translate. Responsive heading size (28px mobile, 36px desktop).

6. **src/app/login/page.tsx** — Wrapped login form in stagger-1 for entrance animation. Added slide-in animation to error state.

7. **src/app/dashboard/page.tsx** — Added staggered entrance animations to all sections. Added info icon to free-tier banner. Added contextual "Upgrade" link when usage >= 8/10. Changed mono amounts from font-semibold to font-medium (spec: 500 weight). Improved empty state with CTA link. Changed "View all →" to animated arrow icon. Improved recent payment list with divide-y for cleaner separators.

8. **src/app/payments/page.tsx** — Added stagger-1 to header. Fixed Add Payment button hover states to use token colors (primary-hover, primary-active).

9. **src/components/features/PaymentTable.tsx** — Added `transition-all` and `focus:ring-3 focus:ring-primary/12` to coin filter select.

10. **src/components/features/PaymentCalculator.tsx** — Added `transition-all` to amount and date inputs. Fixed mono amount weight to font-medium. Added slide-in animation to error state.

11. **src/components/features/PaymentForm.tsx** — Added slide-in animation to error state and preview result card. Fixed mono amount weight to font-medium.

12. **src/app/reports/page.tsx** — Added stagger-1/2/3 animations. Added shadow-sm to active tab. Added hover:bg-bg to inactive tabs. Added animated arrow icon to period cards with group-hover translate.

13. **src/app/reports/[period]/page.tsx** — Added stagger-1/2 animations. Changed back link from "← Reports" text to animated SVG arrow with group-hover translate.

14. **src/components/features/ReportSummary.tsx** — Fixed mono amount weight from font-semibold to font-medium per spec.

15. **src/app/settings/page.tsx** — Added stagger-1/2 entrance animations.

16. **src/app/settings/SettingsForm.tsx** — Added `transition-all` to tax year select element.

17. **src/app/pricing/page.tsx** — Added stagger animations to all sections. Added "Most popular" pill badge on Pro plan card. Added focus ring to billing toggle switch. Added `duration-normal` to toggle knob transition. Added subtle blue shadow to highlighted Pro card. Fixed mono amount weight to font-medium. Added `transition-colors` to billing period labels.

18. **src/components/features/UpgradeModal.tsx** — Added fadeIn to backdrop and scaleIn to modal dialog for entrance animation.

## Responsive Status
| Page | Desktop | Mobile (390px) |
|------|---------|----------------|
| `/` | ✅ | ✅ Hamburger menu, stacked features, centered hero |
| `/login` | ✅ | ✅ max-w-sm card centered |
| `/dashboard` | ✅ | ✅ Stacked stat cards, hamburger nav |
| `/payments` | ✅ | ✅ Table scrolls horizontally, stacked filters |
| `/payments/new` | ✅ | ✅ max-w-lg form |
| `/reports` | ✅ | ✅ Single column period cards |
| `/reports/[period]` | ✅ | ✅ Table scrolls horizontally |
| `/settings` | ✅ | ✅ max-w-md form |
| `/pricing` | ✅ | ✅ Stacked plan cards |

## Microinteractions Added
- **Page entrance**: Staggered fade-up animations on all pages (60ms increments, 350ms duration)
- **Button press**: Active state scale-down (0.98) on all button variants
- **Card hover lift**: Interactive cards lift -2px with shadow on hover
- **Arrow animations**: Links with arrows animate 2px on hover (translate-x-0.5)
- **Error states**: Slide-in animation (200ms ease-out) on all error messages
- **Result cards**: Slide-in animation on calculator and payment form preview results
- **Modal entrance**: Backdrop fades in (120ms), dialog scales in (200ms)
- **Toggle switch**: Smooth knob transition with 200ms duration
- **Mobile menu**: Fade-in animation (120ms) on menu open
- **Focus rings**: 3px ring with 12% primary opacity on all interactive elements (inputs, buttons, selects)

## Build Status
- After design pass: ✅ PASS
