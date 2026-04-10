# MilitaryFinance (MilFi)

## Overview

A military financial management platform with two main products:
1. **MilFi Web App** — Full-stack React + Express web app with military pay calculator, BAH lookup, user accounts, and personalized dashboard
2. **MilitaryFinance Mobile** — Expo (React Native) mobile app with pay calculator, budget tracker, subscription tracker, and more

Built in a pnpm workspace monorepo.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Web framework**: React + Vite + Tailwind CSS v4
- **Mobile framework**: Expo (React Native) with expo-router
- **API framework**: Express 5
- **Authentication**: Clerk (v6, @clerk/react + @clerk/express)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Charts**: Recharts (budget charts, TSP projections, spending breakdowns)
- **Animation**: Framer Motion (screen transitions, counting animations, progress bars)
- **Input Formatting**: react-number-format (live currency formatting in calculator inputs)
- **Dates**: date-fns (PCS tracker, pay period countdown, military date math)
- **State**: Zustand (lightweight cross-screen state — profile, rank, duty station, loans)
- **Notifications**: react-hot-toast (production-grade toast notifications)
- **Build**: esbuild (API server), Vite (web)

## Brand / Design

- **App Name**: MilFi
- **Tagline**: "Military Finance, Simplified."
- **Primary**: Dark Navy (#0a1628) — background
- **Accent**: Gold (#c9a84c) — buttons, highlights, accents
- **Text**: White on dark backgrounds
- **Font**: Inter
- **Logo**: Gold star icon + "MilFi" text
- **UI Style**: Rocket Money-inspired — glassmorphism nav (backdrop-blur-xl), cards with `border-border/40 bg-card/80 backdrop-blur`, `rounded-2xl` icon containers, outcome-focused labels, `text-[11px] uppercase tracking-wider` section labels, mobile hamburger menu with auth actions, social proof/testimonials, trust indicators

## Web App Features

- **Landing Page** — Rocket Money-inspired design: hero with tagline + trust badge, "How It Works" 3-step onboarding, feature cards with outcome-focused labels, testimonials section (3 cards with star ratings), "Your data stays yours" trust/security section, final CTA. Stats bar shows 50+ installations, 24 pay grades, 2026 tables, 100% free core tools
- **Pay Calculator** — Calculate base pay, BAH, BAS, total monthly, annual, and civilian equivalent using 2026 DFAS pay tables. Select pay grade, years of service, dependency status, and optional duty station
- **BAH Lookup** — Look up Basic Allowance for Housing by duty station (30 installations), pay grade, and dependency status
- **Dashboard** (auth required) — Profile setup, current pay summary, saved calculations, Pro features (locked/unlocked based on subscription)
- **Pricing Page** — Free vs Pro comparison, monthly/yearly toggle, Stripe checkout integration
- **Auth** — Clerk-based sign-in/sign-up with protected dashboard route
- **DTI Calculator** (/dashboard/dti) — Military-specific Debt-to-Income calculator with BAH/BAS gross-up (1.25x), VA disability income with 3-year continuation confirmation (Fannie Mae B3-3.1-09), VA residual income with regional thresholds, maintenance/utility deduction, and pass/fail against VA requirements. Includes snapshot save for comparison over time.
- **Save Calculations** — Signed-in users can save pay/BAH calculations to their dashboard
- **Stripe Subscription** — Pro upgrade via Stripe Checkout, manage via Stripe Customer Portal
- **Allotment Auditor** (`/dashboard/allotments`) — Manual LES-based allotment entry (up to 6 rows), predatory lender detection with MLA rights info, orphaned allotment detection with redirect savings suggestions (TSP, SDP, PenFed), MyPay instructions card, and a placeholder bank debt payments section

## Mobile App Features

- Dashboard, Pay Calculator, BAH/BAS Lookup, Budget Tracker, Subscription Tracker, LES Guide, SCRA/MLA Info, Profile
- DTI Calculator — Debt-to-Income ratio analysis with color-coded ratings (Excellent/Good/Caution/High Risk) and VA loan guidelines
- Allotment Auditor — Manual LES allotment entry (up to 6 rows) with type cycling (savings/loan/insurance/other) and optimization tips
- Settings — Manual dark/light/system theme toggle with AsyncStorage persistence, profile shortcut, app branding/version info

### Mobile Theme (Tactical Military Aesthetic)

- **Dark Mode**: Olive-black `#0F1109` bg, `#181A13` surface, gold `#D4AF37` primary, tan `#C8A97E` accent, green `#2ECC71` success, red `#E74C3C` destructive
- **Light Mode**: Warm cream `#FAF8F4` bg, `#F2EFE8` surface, gold `#B8963A` primary, tan `#8B6E4E`, muted `#7A7568`
- **Typography**: Inter (all weights), uppercase tracked section labels (letterSpacing 2-3, fontSize 9-10), big-number hero balance
- **Layout**: Top bar with MilFi brand hex + profile button, hero balance with eye toggle, pay strip, 8-cell quick actions grid, bordered cards with thin `border` instead of drop shadows
- **Theme System**: `ThemeProvider` in `context/ThemeContext.tsx` wraps the app — supports system/light/dark modes with AsyncStorage persistence. `useColors()` reads from `useTheme().resolvedScheme`
- **Colors hook**: `useColors()` from `@/hooks/useColors` returns palette + `gold`, `goldFaint`, `tan`, `tanFaint`, `redFaint`, `surface`, `surfaceUp`, `borderHi`
- **Header Pattern**: All sub-screens use consistent eyebrow (small uppercase label) + bold title headers with back navigation and bottom border
- **More Tab**: Organized into sections — Calculators, Tracking, Resources, App — with icon, label, description per item

## Project Structure

```
artifacts/web/                    # Web app (React + Vite)
├── src/
│   ├── App.tsx                   # Router + Clerk provider + routes
│   ├── index.css                 # Theme variables (navy/gold)
│   ├── components/
│   │   ├── layout.tsx            # Nav header + footer
│   │   └── ui/                   # shadcn/ui components
│   ├── pages/
│   │   ├── landing.tsx           # Landing/marketing page
│   │   ├── pay-calculator.tsx    # Pay calculator with form + results
│   │   ├── bah-lookup.tsx        # BAH rate lookup
│   │   ├── dashboard.tsx         # Auth dashboard + profile setup
│   │   └── not-found.tsx         # 404 page
│   ├── hooks/
│   │   └── use-toast.ts          # Toast notification hook
│   └── lib/
│       └── queryClient.ts        # React Query client

artifacts/api-server/             # Express API server
├── src/
│   ├── app.ts                    # Express app with Clerk middleware
│   ├── routes/
│   │   ├── index.ts              # Route registration
│   │   ├── pay.ts                # POST /api/pay/calculate, GET /api/pay/grades
│   │   ├── bah.ts                # POST /api/bah/lookup, GET /api/bah/stations
│   │   ├── user.ts               # GET/PUT /api/user/profile, GET/POST/DELETE /api/user/calculations
│   │   └── dashboard.ts          # GET /api/dashboard/summary
│   ├── lib/
│   │   └── militaryData.ts       # 2026 DFAS pay tables, 30 stations, BAH rates
│   └── middlewares/
│       └── requireAuth.ts        # Clerk auth middleware

artifacts/mobile/                 # Expo mobile app
lib/db/                           # Drizzle ORM schema + client
lib/api-spec/                     # OpenAPI spec + Orval codegen config
lib/api-zod/                      # Generated Zod schemas
lib/api-client-react/             # Generated React Query hooks
```

## Payments (Stripe)

- **Integration**: Stripe via `stripe-replit-sync` (managed webhooks, auto-sync)
- **Product**: MilFi Pro ($9.99/month or $99/year)
- **Stripe schema**: `stripe.*` tables managed by stripe-replit-sync (DO NOT modify directly)
- **Webhook route**: `POST /api/stripe/webhook` — registered BEFORE `express.json()` in app.ts
- **Seed script**: `artifacts/api-server/src/scripts/seed-products.ts` — run with `pnpm exec tsx`
- **Subscription sync**: `POST /api/stripe/sync-subscription` checks stripe.subscriptions and updates user_profiles
- **Pro gating**: `profile.subscriptionStatus === 'pro'` unlocks features in dashboard

## Spouse & Household System

- **Role Selector**: New users choose "Service Member" or "Military Spouse" on first login
- **User Roles**: service_member, spouse, solo_spouse, dual_military
- **Household Linking**: Service member creates invite code (6-char token), spouse joins via /join page or spouse onboarding
- **Spouse Onboarding**: 4-step flow (invite code, partner status, employment/income, primary concern)
- **Household Dashboard** (/dashboard/household): Combined income, DTI comparison, VA loan impact, deployment mode
- **Deployment Manager** (/dashboard/deployment-manager): SM activates deployment, spouse gets budget tracker and checklist
- **Spouse Tools** (/dashboard/spouse): Career Income Planner, MSRRA Tax Reference, Professional License Tracker
- **Family Pro**: $14.99/mo or $119.99/yr, surfaces ONLY at invite creation and spouse join moments (NOT on pricing page)
- **Viral Loop**: SharePrompt (one-time) for spouses, copy-for-Facebook and share-via-text, analytics tracking
- **Analytics Events**: invite_created, household_joined, spouse_share, family_pro_impression, family_pro_click

## Database Schema

- **user_profiles**: clerkId, branch, payGrade, yearsOfService, dependencyStatus, zipCode, subscriptionStatus (default 'free'), stripeCustomerId, stripeSubscriptionId, userRole, householdId, sharePromptDismissed
- **households**: householdName, createdByUserId, planType, deploymentModeActive, deploymentStart, deploymentEndEstimated
- **household_invites**: householdId, inviterUserId, inviteToken (6-char), role, status (pending/accepted/expired), expiresAt
- **spouse_profiles**: userId, employmentStatus, monthlyIncome, incomeIsTaxable, careerField, hasPortableCareer, monthsUnemployedAfterLastPcs, partnerPayGrade, partnerBranch, primaryConcern
- **deployment_records**: householdId, serviceMemberUserId, deploymentStart/End, locationType, spouseFinanceManager, monthlyBudget, savingsGoal
- **analytics_events**: userId, eventType, lenderName, pageContext, eventData (jsonb)
- **saved_calculations**: userId (FK), type (pay/bah), label, inputs (jsonb), results (jsonb)
- **plaid_items**: userId (FK), accessToken, itemId (unique), institutionName, connectedAt
- **plaid_liabilities**: userId (FK), type, name, institution, balance, minimumPayment, apr, isScraEligible, scraConfirmedByUser, updatedAt
- **dti_snapshots**: userId (FK), inputs (jsonb), results (jsonb), createdAt
- **stripe.\***: Managed by stripe-replit-sync — products, prices, customers, subscriptions, etc.

## API Endpoints

- `GET /api/healthz` — Health check
- `GET /api/pay/grades` — List all pay grades
- `POST /api/pay/calculate` — Calculate military pay
- `GET /api/bah/stations` — List duty stations
- `POST /api/bah/lookup` — Look up BAH rate
- `GET /api/user/profile` — Get user profile (auth)
- `PUT /api/user/profile` — Create/update profile (auth)
- `GET /api/user/calculations` — List saved calculations (auth)
- `POST /api/user/calculations` — Save a calculation (auth)
- `DELETE /api/user/calculations/:id` — Delete calculation (auth, scoped to user)
- `GET /api/dashboard/summary` — Get dashboard data (auth)
- `GET /api/stripe/publishable-key` — Get Stripe publishable key
- `GET /api/stripe/subscription` — Get user subscription status (auth)
- `POST /api/stripe/create-checkout-session` — Create Stripe checkout session (auth)
- `POST /api/stripe/portal` — Create Stripe customer portal session (auth)
- `GET /api/stripe/products-with-prices` — List products with prices
- `POST /api/stripe/sync-subscription` — Sync subscription status from Stripe (auth)
- `POST /api/household/invite` — Create household invite (auth, SM only)
- `GET /api/household/invite/validate` — Validate invite code (public)
- `POST /api/household/join` — Join household via invite code (auth)
- `GET /api/household` — Get household data with members (auth)
- `PUT /api/spouse/profile` — Create/update spouse profile (auth)
- `GET /api/spouse/profile` — Get spouse profile (auth)
- `POST /api/deployment` — Activate deployment mode (auth, SM only)
- `GET /api/deployment` — Get active deployment (auth)
- `POST /api/deployment/deactivate` — Deactivate deployment mode (auth, SM only)
- `POST /api/analytics/event` — Track analytics event (auth)
- `POST /api/user/dismiss-share-prompt` — Dismiss spouse share prompt (auth)
- `POST /api/plaid/create-link-token` — Create Plaid Link token (auth)
- `POST /api/plaid/exchange-token` — Exchange public token for access token (auth)
- `GET /api/plaid/liabilities` — Fetch categorized debts with SCRA flags (auth)
- `GET /api/plaid/transactions` — 90-day transaction history with DFAS detection and predatory lender flagging (auth)
- `GET /api/plaid/institutions` — List connected institutions (auth)
- `DELETE /api/plaid/institution/:itemId` — Disconnect institution (auth)
- `POST /api/dti/calculate` — Calculate DTI ratio and VA residual income (public)
- `GET /api/dti/snapshots` — List saved DTI snapshots (auth)
- `POST /api/dti/snapshots` — Save DTI calculation snapshot (auth)

## Plaid Integration

- **SDK**: `plaid` (Node.js SDK) in api-server, `react-plaid-link` in web
- **Environment**: Sandbox mode (`PLAID_ENV=sandbox`)
- **Secrets needed**: `PLAID_CLIENT_ID`, `PLAID_SECRET` (request from Plaid dashboard)
- **Service module**: `artifacts/api-server/src/lib/plaidClient.ts`
- **Predatory lenders list**: `artifacts/api-server/src/lib/predatoryLenders.ts`
- **Frontend component**: `artifacts/web/src/components/connected-accounts.tsx` — integrated into dashboard
- **Features**: Bank account connection via Plaid Link, liability categorization (credit cards, student loans, mortgages) with SCRA eligibility flags, 90-day transaction history with DFAS deposit detection and predatory lender payment flagging

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/web run dev` — run web app locally
