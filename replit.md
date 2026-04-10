# MilitaryFinance

## Overview

A mobile financial management app built specifically for military service members and families. Built with Expo (React Native) in a pnpm workspace monorepo.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Mobile framework**: Expo (React Native) with expo-router
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM (backend)
- **Mobile persistence**: AsyncStorage (local)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## App Features

- **Dashboard** — Financial overview with take-home pay, income vs. spending breakdown
- **Pay Calculator** — Military base pay by rank and years of service (2024 pay tables)
- **BAH/BAS Lookup** — Basic Allowance for Housing by location/rank, Basic Allowance for Subsistence
- **Budget Tracker** — Track expenses by category with add/delete functionality
- **Subscription Tracker** — Manage recurring subscriptions with monthly/yearly totals
- **LES Guide** — Interactive guide to understanding Leave and Earnings Statements
- **SCRA/MLA Info** — Educational content on Servicemembers Civil Relief Act and Military Lending Act protections
- **Profile** — Set rank, years of service, duty station, and dependent status

## App Structure

```
artifacts/mobile/
├── app/
│   ├── _layout.tsx          # Root layout with providers (BudgetProvider, QueryClient)
│   ├── (tabs)/
│   │   ├── _layout.tsx      # Tab bar with 4 tabs (Home, Pay, Budget, More)
│   │   ├── index.tsx        # Dashboard/home screen
│   │   ├── pay.tsx          # Pay calculator
│   │   ├── budget.tsx       # Budget tracker
│   │   └── more.tsx         # Tools & resources menu
│   ├── profile.tsx          # Profile settings (modal)
│   ├── bah-lookup.tsx       # BAH rate lookup
│   ├── subscriptions.tsx    # Subscription manager
│   ├── les-guide.tsx        # LES educational guide
│   └── scra-info.tsx        # SCRA/MLA info
├── components/              # Reusable UI components
├── constants/
│   ├── colors.ts            # Navy blue/gold theme with dark mode
│   └── militaryData.ts      # Pay tables, BAH rates, ranks, categories
├── context/
│   └── BudgetContext.tsx     # Global state for expenses, subscriptions, profile
└── hooks/
    └── useColors.ts         # Theme hook
```

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Design

- Navy blue (#1B5E8A) and gold (#C9942E) color scheme
- Dark mode support
- Inter font family
- Military-themed icons and terminology
