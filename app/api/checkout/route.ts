import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import Stripe from 'stripe'

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' })
}

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies })
  const stripe = getStripe()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { planId } = await request.json()
  
  const priceMap: Record<string, string> = {
    starter: process.env.STRIPE_PRICE_STARTER!,
    pro:     process.env.STRIPE_PRICE_PRO!,
    agency:  process.env.STRIPE_PRICE_AGENCY!,
  }
  
  const priceId = priceMap[planId]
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