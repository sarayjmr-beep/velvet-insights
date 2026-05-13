# Velvet Insights — Setup Guide

## Prerequisites
- Node.js 18+ and npm/yarn/pnpm
- Supabase account (free tier works)
- Stripe account (test keys OK for development)
- Twin API key

## 1. Supabase Setup

1. Create a new project at https://app.supabase.com
2. Run the following SQL in the Supabase SQL Editor:

```sql
-- Profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  plan TEXT NOT NULL DEFAULT 'free',
  analyses_used INTEGER NOT NULL DEFAULT 0,
  analyses_limit INTEGER NOT NULL DEFAULT 5,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analyses table
CREATE TABLE analyses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'other',
  category TEXT NOT NULL DEFAULT 'General',
  status TEXT NOT NULL DEFAULT 'pending',
  result JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users view own analyses" ON analyses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users create own analyses" ON analyses FOR INSERT WITH CHECK (auth.uid() = user_id);
```

3. Enable Google OAuth in Authentication > Providers
4. Add your site URL and callback: `https://yourdomain.com/auth/callback`

## 2. Stripe Setup

1. Create a Stripe account and get your API keys from https://dashboard.stripe.com/apikeys
2. Create three products with monthly and annual prices:
   - Starter: $19/month, $180/year
   - Pro: $49/month, $468/year
   - Agency: $99/month, $948/year
3. Copy the price IDs to your `.env.local`
4. Add webhook endpoint: `https://yourdomain.com/api/webhook/stripe`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

## 3. Environment Variables

Copy `.env.example` to `.env.local` and fill in all values:

```bash
cp .env.example .env.local
```

## 4. API Routes (Required — not included in package)

You need to add these server-side API routes manually (they handle secrets):

- `app/api/analyze/route.ts` — receives POST with {url, platform, category}, calls Twin API
- `app/api/checkout/route.ts` — creates Stripe checkout session
- `app/api/webhook/stripe/route.ts` — handles Stripe webhooks
- `app/auth/callback/route.ts` — handles Supabase OAuth callback

See `guia-despliegue-vercel.md` for complete implementation details.

## 5. Development

```bash
npm install
npm run dev
```

Open http://localhost:3000

## 6. Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add all environment variables in the Vercel dashboard under Settings > Environment Variables.
