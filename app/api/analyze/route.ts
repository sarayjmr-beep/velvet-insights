import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { analyzeUrl, getMockResult } from '@/lib/twin-api'

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { url, platform, category } = await request.json()

  const { data: profile } = await supabase
    .from('profiles').select('analyses_used, analyses_limit, plan').eq('id', user.id).single()
  
  if (profile && profile.analyses_used >= profile.analyses_limit) {
    return NextResponse.json({ error: 'Has alcanzado el límite de análisis de tu plan.' }, { status: 429 })
  }

  const { data: analysis } = await supabase.from('analyses').insert({
    user_id: user.id, url, platform, category, status: 'processing'
  }).select().single()

  try {
    const result = process.env.TWIN_API_KEY
      ? await analyzeUrl({ url, category, platform, userId: user.id })
      : getMockResult(url)

    await supabase.from('analyses').update({ status: 'completed', result }).eq('id', analysis.id)

    await supabase.from('profiles').update({
      analyses_used: (profile?.analyses_used ?? 0) + 1
    }).eq('id', user.id)

    return NextResponse.json({ analysis: { ...analysis, status: 'completed', result } })
  } catch (err: unknown) {
    await supabase.from('analyses').update({ status: 'failed' }).eq('id', analysis.id)
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Error interno' }, { status: 500 })
  }
}