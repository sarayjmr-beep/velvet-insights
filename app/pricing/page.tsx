// app/pricing/page.tsx — Velvet Insights Pricing
// Destination: app/pricing/page.tsx
'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase-client'

type Plan = { id: string; name: string; price: number; yearlyPrice: number; desc: string; features: string[]; highlight: boolean; cta: string; priceEnvKey: string }

const PLANS: Plan[] = [
  {
    id: 'starter', name: 'Starter', price: 19, yearlyPrice: 15,
    desc: 'Perfecto para creadores individuales que quieren empezar.',
    features: ['50 análisis por mes','Todas las plataformas sociales','Exportación CSV','Soporte por email'],
    highlight: false, cta: 'Empezar ahora', priceEnvKey: 'STRIPE_PRICE_STARTER',
  },
  {
    id: 'pro', name: 'Pro', price: 49, yearlyPrice: 39,
    desc: 'Para profesionales y agencias pequeñas con más necesidades.',
    features: ['200 análisis por mes','Todo lo de Starter','Análisis con IA avanzada','Reportes detallados','API access','Soporte prioritario'],
    highlight: true, cta: 'Comenzar Pro', priceEnvKey: 'STRIPE_PRICE_PRO',
  },
  {
    id: 'agency', name: 'Agency', price: 99, yearlyPrice: 79,
    desc: 'Para agencias y equipos que gestionan múltiples cuentas.',
    features: ['Análisis ilimitados','Todo lo de Pro','Múltiples usuarios','Dashboard de equipo','Webhooks','Soporte dedicado'],
    highlight: false, cta: 'Contactar ventas', priceEnvKey: 'STRIPE_PRICE_AGENCY',
  },
]

export default function PricingPage() {
  const [yearly, setYearly]   = useState(false)
  const [loading, setLoading] = useState<string | null>(null)

  async function handleCheckout(plan: Plan) {
    setLoading(plan.id)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { window.location.href = '/login'; return }

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: plan.id, yearly }),
      })
      const { url } = await res.json()
      if (url) window.location.href = url
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <h1 className="text-4xl font-bold text-text-primary">Planes y precios</h1>
        <p className="text-text-secondary mt-3 text-lg">Sin sorpresas. Cancela en cualquier momento.</p>

        {/* Toggle */}
        <div className="flex items-center justify-center gap-4 mt-6">
          <span className={`text-sm ${!yearly ? 'text-text-primary font-medium' : 'text-text-muted'}`}>Mensual</span>
          <button onClick={() => setYearly(y => !y)}
            className={`w-12 h-6 rounded-full relative transition-colors ${yearly ? 'bg-primary' : 'bg-border'}`}>
            <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${yearly ? 'translate-x-7' : 'translate-x-1'}`}/>
          </button>
          <span className={`text-sm ${yearly ? 'text-text-primary font-medium' : 'text-text-muted'}`}>
            Anual <span className="text-accent-green text-xs font-semibold">(-20%)</span>
          </span>
        </div>
      </motion.div>

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan, i) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`relative rounded-2xl p-7 flex flex-col transition-all ${
              plan.highlight
                ? 'bg-gradient-to-b from-primary/20 to-surface border-2 border-primary/50 shadow-glow-purple'
                : 'glass border border-border hover:border-border-bright'
            }`}
          >
            {plan.highlight && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-gradient-to-r from-primary to-accent-blue text-white text-xs font-bold px-4 py-1 rounded-full">
                  MÁS POPULAR
                </span>
              </div>
            )}

            <div className="mb-6">
              <h2 className="text-xl font-bold text-text-primary">{plan.name}</h2>
              <p className="text-text-secondary text-sm mt-1">{plan.desc}</p>
              <div className="mt-4">
                <span className="text-4xl font-extrabold text-text-primary">
                  ${yearly ? plan.yearlyPrice : plan.price}
                </span>
                <span className="text-text-muted text-sm ml-1">/mes</span>
              </div>
              {yearly && (
                <p className="text-accent-green text-xs mt-1">Facturado anualmente · Ahorras ${(plan.price - plan.yearlyPrice) * 12}/año</p>
              )}
            </div>

            <ul className="space-y-2.5 flex-1 mb-8">
              {plan.features.map(f => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-text-secondary">
                  <svg className="w-4 h-4 text-accent-green mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => handleCheckout(plan)}
              disabled={loading === plan.id}
              className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition-all disabled:opacity-60 ${
                plan.highlight
                  ? 'btn-primary'
                  : 'border border-border hover:border-border-bright bg-surface-elevated text-text-primary hover:bg-surface'
              }`}
            >
              {loading === plan.id ? 'Redirigiendo...' : plan.cta}
            </button>
          </motion.div>
        ))}
      </div>

      {/* Free tier note */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
        className="glass rounded-2xl p-6 text-center">
        <p className="text-text-secondary text-sm">
          Plan <strong className="text-text-primary">Gratis</strong>: 5 análisis por mes. Sin tarjeta de crédito.{' '}
          <a href="/register" className="text-primary hover:text-primary-light transition-colors font-medium">Crear cuenta →</a>
        </p>
      </motion.div>
    </div>
  )
}
