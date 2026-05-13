# Velvet Insights — SaaS Frontend Source Package

Social media content analyzer built with Next.js 14, Tailwind CSS, TypeScript, Supabase Auth, Stripe, and Framer Motion.

## Flat-File Folder Mapping

All files in this package are **flat** (no subdirectories). Place each file at the destination path shown below when setting up your project.

| Generated Filename | Destination Path |
|---|---|
| `package.json` | `package.json` |
| `tailwind.config.ts` | `tailwind.config.ts` |
| `env.example` | `.env.example` |
| `middleware.ts` | `middleware.ts` |
| `globals.css` | `app/globals.css` |
| `app-layout.tsx` | `app/layout.tsx` |
| `app-page.tsx` | `app/page.tsx` |
| `app-login-page.tsx` | `app/login/page.tsx` |
| `app-register-page.tsx` | `app/register/page.tsx` |
| `app-analyzer-page.tsx` | `app/analyzer/page.tsx` |
| `app-history-page.tsx` | `app/history/page.tsx` |
| `app-pricing-page.tsx` | `app/pricing/page.tsx` |
| `components-navbar.tsx` | `src/components/Navbar.tsx` |
| `components-dashboard.tsx` | `src/components/Dashboard.tsx` |
| `components-analysis-card.tsx` | `src/components/AnalysisCard.tsx` |
| `lib-supabase.ts` | `src/lib/supabase.ts` |
| `lib-auth.ts` | `src/lib/auth.ts` |
| `lib-twin-api.ts` | `src/lib/twin-api.ts` |
| `setup-guide.md` | `docs/setup-guide.md` |
| `guia-despliegue-vercel.md` | `docs/guia-despliegue-vercel.md` |

## Quick Start

1. Copy `.env.example` to `.env.local` and fill in values
2. `npm install`
3. Add the required API routes (see `setup-guide.md`)
4. `npm run dev`

## Tech Stack

- **Framework**: Next.js 14 App Router
- **Styling**: Tailwind CSS + Glassmorphism
- **Language**: TypeScript
- **Auth**: Supabase Auth (email + Google OAuth)
- **Database**: Supabase (PostgreSQL)
- **Payments**: Stripe Checkout + Webhooks
- **Animations**: Framer Motion
- **Charts**: Recharts
- **AI Integration**: Twin API

## Features

- Dark premium theme (`#0a0a0f` background, purple/blue gradients)
- Glassmorphism cards with fade-in animations
- Mobile-first responsive design
- Spanish-ready UI (all labels and copy in Spanish)
- Protected dashboard with route middleware
- Social media URL analyzer (Instagram, TikTok, YouTube, Twitter, LinkedIn)
- Analysis history with search, filter, and CSV export
- Three-tier pricing page (Starter, Pro, Agency)
- Supabase data model with RLS policies
- Twin API integration helper with mock fallback

## API Routes (Not Included)

These server-side route handlers must be created manually to keep secrets private:

- `app/auth/callback/route.ts` — OAuth callback
- `app/api/analyze/route.ts` — Analysis endpoint
- `app/api/checkout/route.ts` — Stripe checkout
- `app/api/webhook/stripe/route.ts` — Stripe webhooks

Full code for all four routes is included in `guia-despliegue-vercel.md`.
