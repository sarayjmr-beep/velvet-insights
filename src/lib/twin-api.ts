// lib/twin-api.ts — Velvet Insights Twin API integration
// Destination: src/lib/twin-api.ts
// NOTE: Use only in server-side code (API routes, Server Actions, Route Handlers).
// Never import in Client Components.

import type { AnalysisResult } from './supabase'

const TWIN_API_BASE = process.env.TWIN_API_BASE_URL ?? 'https://api.twin.so'
const TWIN_API_KEY  = process.env.TWIN_API_KEY ?? ''

// ─── HTTP helper ──────────────────────────────────────────────────────────────

async function twinFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${TWIN_API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TWIN_API_KEY}`,
      ...(init.headers ?? {}),
    },
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`Twin API ${res.status}: ${body}`)
  }
  return res.json() as Promise<T>
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type TwinRunInput = {
  agent_id: string
  input: Record<string, unknown>
}

export type TwinRunResponse = {
  run_id: string
  status: 'queued' | 'running' | 'completed' | 'failed'
  output?: Record<string, unknown>
  error?:  string
}

export type AnalyzeUrlInput = {
  url:      string
  category: string
  platform: string
  userId:   string
}

// ─── Core function ────────────────────────────────────────────────────────────

export async function analyzeUrl(input: AnalyzeUrlInput): Promise<AnalysisResult> {
  // 1. Trigger a Twin agent run
  const run = await twinFetch<TwinRunResponse>('/v1/runs', {
    method: 'POST',
    body: JSON.stringify({
      agent_id: process.env.TWIN_ANALYZER_AGENT_ID ?? 'velvet-analyzer',
      input: {
        url:      input.url,
        category: input.category,
        platform: input.platform,
        user_id:  input.userId,
      },
    }),
  })

  // 2. Poll until complete (max 30 s)
  const result = await pollRun(run.run_id, 30_000)

  // 3. Normalize to AnalysisResult shape
  return normalizeResult(result)
}

async function pollRun(runId: string, timeoutMs: number): Promise<Record<string, unknown>> {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const run = await twinFetch<TwinRunResponse>(`/v1/runs/${runId}`)
    if (run.status === 'completed' && run.output) return run.output
    if (run.status === 'failed') throw new Error(run.error ?? 'Analysis run failed')
    await new Promise(r => setTimeout(r, 1500))
  }
  throw new Error('Analysis timed out')
}

function normalizeResult(raw: Record<string, unknown>): AnalysisResult {
  const score = Number(raw.score ?? raw.engagement_score ?? 70)
  return {
    score:           Math.min(100, Math.max(0, score)),
    sentiment:       (['positive','neutral','negative'].includes(raw.sentiment as string)
                       ? raw.sentiment : 'neutral') as AnalysisResult['sentiment'],
    engagement_rate: Number(raw.engagement_rate ?? raw.engagementRate ?? 3.5),
    reach_estimate:  Number(raw.reach_estimate ?? raw.reachEstimate ?? 1000),
    hashtags:        Array.isArray(raw.hashtags) ? raw.hashtags as string[] : [],
    keywords:        Array.isArray(raw.keywords) ? raw.keywords as string[] : [],
    recommendations: Array.isArray(raw.recommendations) ? raw.recommendations as string[] : [],
    summary:         String(raw.summary ?? raw.description ?? 'No summary available'),
    metrics: {
      likes:    Number((raw.metrics as Record<string,unknown>)?.likes    ?? raw.likes    ?? 0),
      comments: Number((raw.metrics as Record<string,unknown>)?.comments ?? raw.comments ?? 0),
      shares:   Number((raw.metrics as Record<string,unknown>)?.shares   ?? raw.shares   ?? 0),
      views:    Number((raw.metrics as Record<string,unknown>)?.views    ?? raw.views    ?? 0),
    },
  }
}

// ─── Usage / quota ────────────────────────────────────────────────────────────

export async function getRemainingCredits(): Promise<number> {
  try {
    const data = await twinFetch<{ credits_remaining: number }>('/v1/account')
    return data.credits_remaining
  } catch {
    return -1
  }
}

// ─── Mock (development / no API key) ─────────────────────────────────────────

export function getMockResult(url: string): AnalysisResult {
  const seed = url.length % 10
  return {
    score:           65 + seed * 3,
    sentiment:       seed > 6 ? 'positive' : seed > 3 ? 'neutral' : 'negative',
    engagement_rate: 2.5 + seed * 0.4,
    reach_estimate:  5000 + seed * 1500,
    hashtags:        ['#marketing', '#socialmedia', '#content', '#growth'].slice(0, 2 + (seed % 3)),
    keywords:        ['engagement', 'reach', 'audience', 'brand'].slice(0, 2 + (seed % 3)),
    recommendations: [
      'Publica en horarios de mayor actividad de tu audiencia.',
      'Usa entre 5 y 10 hashtags relevantes para maximizar el alcance.',
      'Responde comentarios en las primeras 2 horas para mejorar el engagement.',
    ],
    summary: 'El contenido muestra un nivel de engagement por encima del promedio para su nicho. Se recomienda aumentar la frecuencia de publicación y experimentar con contenido en video corto.',
    metrics: { likes: 1200 + seed * 200, comments: 85 + seed * 15, shares: 43 + seed * 8, views: 18000 + seed * 3000 },
  }
}
