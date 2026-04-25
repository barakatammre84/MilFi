# MilitaryFinance (MilFi)

## Overview
MilFi is a comprehensive financial management platform designed for the military community. It offers two primary products: a full-stack web application and an Expo (React Native) mobile application. The platform aims to simplify military finance by providing tools for pay calculation, housing allowance lookups, debt-to-income analysis, budget tracking, and specialized resources for service members and their spouses. The project's vision is to become the leading financial toolkit for military families, offering personalized insights and support for financial well-being, with ambitions to expand features like household financial management and deployment-specific tools.

## User Preferences
I prefer clear, concise explanations and actionable advice. I like an iterative development process where I can provide feedback frequently. Please ask before making any major architectural changes or introducing new third-party dependencies. I expect the agent to prioritize security and data privacy in all implementations.

## System Architecture

### Monorepo Structure
The project is built as a pnpm workspace monorepo, organizing `web`, `api-server`, and `mobile` applications, along with shared libraries for database, API specifications, and generated clients.

### Technology Stack
- **Monorepo Tool**: pnpm workspaces
- **Node.js**: v24
- **TypeScript**: v5.9
- **Web App**: React with Vite and Tailwind CSS v4
- **Mobile App**: Expo (React Native) with Expo Router
- **API**: Express 5
- **Authentication**: Clerk (for both web and API)
- **Database**: PostgreSQL with Drizzle ORM
- **Validation**: Zod with `drizzle-zod`
- **API Codegen**: Orval (from OpenAPI spec)
- **State Management**: Zustand
- **Charting**: Recharts
- **Animation**: Framer Motion

### UI/UX and Design Principles
- **Brand**: MilFi, "Military Finance, Simplified."
- **Color Scheme (Web)**: Dark Navy (`#0a1628`), Gold (`#c9a84c`), White text.
- **Font**: Inter.
- **UI Style (Web)**: Rocket Money-inspired with glassmorphism navigation, `rounded-2xl` cards, outcome-focused labels, and `text-[11px] uppercase tracking-wider` section labels.
- **Color Scheme (Mobile - Dark Mode)**: Olive-black (`#0F1109`), Gold (`#D4AF37`), Tan (`#C8A97E`).
- **Color Scheme (Mobile - Light Mode)**: Warm cream (`#FAF8F4`), Gold (`#B8963A`), Muted Tan (`#8B6E4E`).
- **Typography (Mobile)**: Inter, uppercase tracked section labels, big-number hero balances.
- **Layout (Mobile)**: Rocket Money-inspired dashboard with account-style rows (Base Pay, BAH, BAS, Net Take-Home, Subscriptions) with expandable chevrons, setup checklist with progress bar, sync timestamp row, clean card-based layout, and quick actions grid.
- **Navigation (Mobile)**: 5-tab bar — Dashboard, Recurring, Spending, Pay, More. Recurring tab (subscriptions) promoted from More menu.
- **Theming (Mobile)**: `ThemeProvider` with system/light/dark modes and AsyncStorage persistence.

### Core Features
- **Web App**: Landing page with onboarding and testimonials, Pay Calculator (2026 DFAS tables), BAH Lookup (30 installations), User Dashboard (profile, saved calculations, Pro features), Pricing page, and Clerk-based authentication. Advanced features include a military-specific DTI Calculator, Allotment Auditor, Stripe subscription management, an LES Decoder (paste/upload + a no-upload "Try with sample LES" demo backed by the realistic E-5 fixture in `@workspace/les-parser`, plus a "What is an LES?" link to the bundled DFAS sample PDF at `/sample-les.pdf`), and a 5-screen interactive SCRA Rate Protection Calculator (eligibility, loan entry, results with animated counters, document generation with claim letters/call scripts/NCO reports, and action tracker).
- **Mobile App**: Dashboard, Pay Calculator, BAH/BAS Lookup, Budget/Subscription Trackers, LES Guide, SCRA/MLA Info, DTI Calculator with color-coded risk assessment and Plaid import, Allotment Auditor with optimization tips, Connected Accounts screen (Plaid bank linking, liability display, transaction flags), and customizable theme settings. Pro features include: Deployment Savings Optimizer (CZTE, SDP, TSP), PCS Calculator (DLA, TLE, MALT, PPM), LES Decoder (paste/upload PDF, server-side parsing, anomaly detection for predatory allotments / missing BAH / zero TSP / SGLI overage / leave use-or-lose, totals reconciliation, per-line share — backed by `@workspace/les-parser` shared library), and SCRA Monitor with action checklist and progress tracking. Pro feature gating via `ProFeatureGate` component with `isPro` state in `BudgetContext`. Upgrade flow opens Stripe web checkout in browser.
- **Spouse & Household System**: Role selection (Service Member/Spouse), household linking via invite codes, spouse onboarding flow, combined household dashboard, deployment manager, and dedicated spouse tools (Career Income Planner, MSRRA Tax Reference, Professional License Tracker). This system includes a "Family Pro" tier.

### API Endpoints
A comprehensive set of RESTful API endpoints support features such as:
- Health check
- Pay and BAH calculations and data retrieval
- User profile management and saved calculations
- Dashboard data summaries
- Stripe integration for subscriptions
- Household and spouse profile management
- Deployment status management
- Analytics event tracking
- Plaid integration for financial data
- DTI calculation and snapshot management

## External Dependencies
- **Clerk**: User authentication and authorization.
- **PostgreSQL**: Primary database for all application data.
- **Stripe**: Payment processing for MilFi Pro and Family Pro subscriptions, including webhooks and customer portal integration.
- **Plaid**: Bank account connectivity, liability categorization (with SCRA eligibility), transaction history analysis, and predatory lender flagging.
- **DFAS Pay Tables**: Integration of 2026 DFAS military pay tables.