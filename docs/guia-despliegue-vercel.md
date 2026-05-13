# Guía de Despliegue: Velvet Insights en Vercel

## Índice
1. [Prerequisitos](#prerequisitos)
2. [Configuración de Supabase](#supabase)
3. [Configuración de Stripe](#stripe)
4. [Twin API](#twin-api)
5. [Despliegue en Vercel](#vercel)
6. [API Routes necesarias](#api-routes)
7. [Variables de entorno](#variables)
8. [Verificación post-despliegue](#verificacion)

---

## 1. Prerequisitos

- Node.js 18 o superior
- Cuenta en [Supabase](https://supabase.com) (gratuita)
- Cuenta en [Stripe](https://stripe.com) (puedes empezar en modo test)
- Clave API de Twin
- Cuenta en [Vercel](https://vercel.com) (gratuita)
- Git y GitHub/GitLab

---

## 2. Configuración de Supabase {#supabase}

### 2.1 Crear el proyecto

1. Ve a https://app.supabase.com y crea un nuevo proyecto.
2. Elige región más cercana a tus usuarios.
3. Guarda la URL y las claves (anon y service_role).

### 2.2 Crear tablas

Abre el **SQL Editor** en Supabase y ejecuta:

```sql
-- Tabla de perfiles de usuarios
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

-- Tabla de análisis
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

-- Habilitar Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para profiles
CREATE POLICY "Los usuarios ven su propio perfil"
  ON profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Los usuarios actualizan su propio perfil"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- Políticas RLS para analyses
CREATE POLICY "Los usuarios ven sus análisis"
  ON analyses FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios crean sus análisis"
  ON analyses FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los usuarios actualizan sus análisis"
  ON analyses FOR UPDATE USING (auth.uid() = user_id);

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER analyses_updated_at
  BEFORE UPDATE ON analyses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### 2.3 Configurar autenticación OAuth con Google

1. Ve a **Authentication → Providers → Google**.
2. Activa Google y añade tu Client ID y Secret de [Google Cloud Console](https://console.cloud.google.com).
3. En la configuración del proyecto Supabase, añade tu dominio en **Site URL**: `https://tudominio.com`
4. Añade la URL de callback en los **Redirect URLs**: `https://tudominio.com/auth/callback`

---

## 3. Configuración de Stripe {#stripe}

### 3.1 Crear productos y precios

1. Ve a https://dashboard.stripe.com/products y crea los tres productos:

   **Starter — $19/mes**
   - Precio mensual: $19.00 USD/month → copia el `price_...` ID
   - Precio anual: $180.00 USD/year → copia el `price_...` ID

   **Pro — $49/mes**
   - Precio mensual: $49.00 USD/month → copia el ID
   - Precio anual: $468.00 USD/year → copia el ID

   **Agency — $99/mes**
   - Precio mensual: $99.00 USD/month → copia el ID
   - Precio anual: $948.00 USD/year → copia el ID

### 3.2 Configurar Webhook

1. Ve a **Developers → Webhooks → Add endpoint**.
2. URL del endpoint: `https://tudominio.com/api/webhook/stripe`
3. Selecciona los eventos:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Copia el **Webhook signing secret** (`whsec_...`).

---

## 4. Twin API {#twin-api}

1. Accede a tu cuenta de Twin y copia tu API key.
2. Si usas un agente Twin específico para el análisis, copia su agent_id.
3. Añade ambos valores al `.env.local`.

---

## 5. Despliegue en Vercel {#vercel}

### 5.1 Subir código a GitHub

```bash
git init
git add .
git commit -m "Initial commit: Velvet Insights"
git remote add origin https://github.com/tuusuario/velvet-insights.git
git push -u origin main
```

### 5.2 Importar en Vercel

1. Ve a https://vercel.com/new
2. Importa tu repositorio de GitHub.
3. Framework preset: **Next.js** (se detecta automáticamente).
4. Haz clic en **Deploy**.

### 5.3 Variables de entorno en Vercel

Ve a **Settings → Environment Variables** y añade todas las variables del `.env.example`:

| Variable | Dónde obtenerla |
|----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe → Developers → API Keys |
| `STRIPE_SECRET_KEY` | Stripe → Developers → API Keys |
| `STRIPE_WEBHOOK_SECRET` | Stripe → Developers → Webhooks |
| `STRIPE_PRICE_STARTER` | Stripe → Products → Starter → Price ID |
| `STRIPE_PRICE_PRO` | Stripe → Products → Pro → Price ID |
| `STRIPE_PRICE_AGENCY` | Stripe → Products → Agency → Price ID |
| `TWIN_API_KEY` | Twin → Settings |
| `TWIN_API_BASE_URL` | `https://api.twin.so` |
| `NEXT_PUBLIC_APP_URL` | Tu dominio Vercel o personalizado |

---

## 6. API Routes necesarias {#api-routes}

Estas rutas NO están incluidas en el paquete base ya que manejan secretos del servidor. Debes crearlas manualmente:

### app/auth/callback/route.ts

```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = createRouteHandlerClient({ cookies })
    await supabase.auth.exchangeCodeForSession(code)
  }
  return NextResponse.redirect(`${origin}${next}`)
}
```

### app/api/analyze/route.ts

```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { analyzeUrl, getMockResult } from '@/lib/twin-api'

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { url, platform, category } = await request.json()

  // Check usage quota
  const { data: profile } = await supabase
    .from('profiles').select('analyses_used, analyses_limit, plan').eq('id', user.id).single()
  
  if (profile && profile.analyses_used >= profile.analyses_limit) {
    return NextResponse.json({ error: 'Has alcanzado el límite de análisis de tu plan.' }, { status: 429 })
  }

  // Create pending analysis record
  const { data: analysis } = await supabase.from('analyses').insert({
    user_id: user.id, url, platform, category, status: 'processing'
  }).select().single()

  try {
    // Call Twin API (use getMockResult in development if no API key)
    const result = process.env.TWIN_API_KEY
      ? await analyzeUrl({ url, category, platform, userId: user.id })
      : getMockResult(url)

    // Update analysis with result
    await supabase.from('analyses').update({ status: 'completed', result }).eq('id', analysis.id)

    // Increment usage counter
    await supabase.from('profiles').update({
      analyses_used: (profile?.analyses_used ?? 0) + 1
    }).eq('id', user.id)

    return NextResponse.json({ analysis: { ...analysis, status: 'completed', result } })
  } catch (err: unknown) {
    await supabase.from('analyses').update({ status: 'failed' }).eq('id', analysis.id)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error interno' }, { status: 500 })
  }
}
```

### app/api/checkout/route.ts

```typescript
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' })

const PRICE_MAP: Record<string, string> = {
  starter: process.env.STRIPE_PRICE_STARTER!,
  pro:     process.env.STRIPE_PRICE_PRO!,
  agency:  process.env.STRIPE_PRICE_AGENCY!,
}

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { planId } = await request.json()
  const priceId = PRICE_MAP[planId]
  if (!priceId) return NextResponse.json({ error: 'Plan inválido' }, { status: 400 })

  const session = await stripe.checkout.sessions.create({
    customer_email: user.email,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=1`,
    cancel_url:  `${process.env.NEXT_PUBLIC_APP_URL}/pricing`,
    metadata: { user_id: user.id, plan_id: planId },
  })

  return NextResponse.json({ url: session.url })
}
```

### app/api/webhook/stripe/route.ts

```typescript
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' })
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const PLAN_LIMITS: Record<string, { limit: number }> = {
  starter: { limit: 50 },
  pro:     { limit: 200 },
  agency:  { limit: 999999 },
}

export async function POST(request: Request) {
  const body = await request.text()
  const sig  = headers().get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Webhook inválido' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session  = event.data.object as Stripe.Checkout.Session
    const userId   = session.metadata?.user_id
    const planId   = session.metadata?.plan_id ?? 'starter'
    const planInfo = PLAN_LIMITS[planId] ?? { limit: 50 }

    if (userId) {
      await supabase.from('profiles').update({
        plan: planId,
        analyses_limit: planInfo.limit,
        stripe_customer_id: session.customer as string,
        stripe_subscription_id: session.subscription as string,
      }).eq('id', userId)
    }
  }

  return NextResponse.json({ received: true })
}
```

---

## 7. Variables de entorno resumen {#variables}

```bash
# .env.local (nunca subir a git)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_STARTER=
STRIPE_PRICE_PRO=
STRIPE_PRICE_AGENCY=
TWIN_API_KEY=
TWIN_API_BASE_URL=https://api.twin.so
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 8. Verificación post-despliegue {#verificacion}

- [ ] La página principal carga y redirige a `/login`
- [ ] El registro de usuarios funciona (email + Google)
- [ ] El dashboard muestra los datos del perfil
- [ ] El analizador acepta URLs y devuelve resultados
- [ ] El historial carga los análisis previos
- [ ] La exportación CSV descarga correctamente
- [ ] Los planes de precios muestran los botones de pago
- [ ] El checkout de Stripe redirige correctamente
- [ ] Los webhooks de Stripe actualizan el plan del usuario

---

*Generado por Velvet Insights Builder · Mayo 2026*
