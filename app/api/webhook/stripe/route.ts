import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const PLAN_LIMITS: Record<string, { limit: number }> = {
  starter: { limit: 50 },
  pro:     { limit: 200 },
  agency:  { limit: 999999 },
}

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' })
}

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function POST(request: Request) {
  const stripe = getStripe()
  const supabase = getSupabase()
  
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

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription
    const { data: profiles } = await supabase.from('profiles')
      .select('id').eq('stripe_subscription_id', subscription.id).single()
    
    if (profiles?.id) {
      await supabase.from('profiles').update({
        plan: 'free',
        analyses_limit: 5,
        stripe_subscription_id: null,
      }).eq('id', profiles.id)
    }
  }

  return NextResponse.json({ received: true })
}