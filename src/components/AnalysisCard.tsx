// components/AnalysisCard.tsx — Velvet Insights
// Destination: src/components/AnalysisCard.tsx
'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Analysis } from '@/lib/supabase'

type Props = { analysis: Analysis }

const SENTIMENT_STYLES: Record<string, string> = {
  positive: 'bg-green-500/10 text-green-400 border-green-500/20',
  neutral:  'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  negative: 'bg-red-500/10 text-red-400 border-red-500/20',
}

function ScoreRing({ score }: { score: number }) {
  const r   = 28
  const circ = 2 * Math.PI * r
  const off  = circ - (score / 100) * circ
  const color = score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444'
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" className="transform -rotate-90">
      <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6"/>
      <motion.circle
        cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="6"
        strokeLinecap="round" strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: off }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
      <text x="36" y="40" textAnchor="middle" dominantBaseline="middle"
        className="transform rotate-90 origin-center"
        style={{ transform: 'rotate(90deg)', transformOrigin: '36px 36px', fill: color, fontSize: '14px', fontWeight: '700' }}>
        {score}
      </text>
    </svg>
  )
}

export default function AnalysisCard({ analysis: a }: Props) {
  const [expanded, setExpanded] = useState(false)
  const r = a.result

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl overflow-hidden"
    >
      {/* Header row */}
      <div className="flex items-start justify-between p-5 cursor-pointer" onClick={() => r && setExpanded(e => !e)}>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-text-primary font-medium truncate">{a.url}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-xs text-text-muted capitalize">{a.platform}</span>
            <span className="text-text-muted/40">·</span>
            <span className="text-xs text-text-muted">{new Date(a.created_at).toLocaleDateString('es-ES')}</span>
            {a.category && <span className="tag text-xs">{a.category}</span>}
          </div>
        </div>

        <div className="flex items-center gap-3 ml-4 shrink-0">
          {r && <ScoreRing score={r.score} />}
          <span className={`text-xs px-2.5 py-1 rounded-full border ${
            a.status === 'completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
            a.status === 'failed' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
            'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
          }`}>{a.status}</span>
          {r && (
            <svg className={`w-4 h-4 text-text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </div>
      </div>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && r && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-border"
          >
            <div className="p-5 space-y-5">
              {/* Summary */}
              <p className="text-sm text-text-secondary leading-relaxed">{r.summary}</p>

              {/* Metrics grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Me gusta', val: r.metrics.likes.toLocaleString() },
                  { label: 'Comentarios', val: r.metrics.comments.toLocaleString() },
                  { label: 'Compartidos', val: r.metrics.shares.toLocaleString() },
                  { label: 'Vistas', val: r.metrics.views.toLocaleString() },
                ].map(m => (
                  <div key={m.label} className="bg-surface-elevated rounded-xl p-3 text-center">
                    <div className="text-lg font-bold text-text-primary">{m.val}</div>
                    <div className="text-xs text-text-muted mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>

              {/* Engagement + Reach */}
              <div className="flex flex-wrap gap-3 text-sm">
                <span className="text-text-secondary">Engagement: <strong className="text-text-primary">{r.engagement_rate.toFixed(1)}%</strong></span>
                <span className="text-text-secondary">Alcance estimado: <strong className="text-text-primary">{r.reach_estimate.toLocaleString()}</strong></span>
                <span className={`px-2.5 py-0.5 rounded-full border text-xs ${SENTIMENT_STYLES[r.sentiment]}`}>
                  {r.sentiment === 'positive' ? 'Positivo' : r.sentiment === 'negative' ? 'Negativo' : 'Neutral'}
                </span>
              </div>

              {/* Hashtags */}
              {r.hashtags.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Hashtags</p>
                  <div className="flex flex-wrap gap-1.5">{r.hashtags.map(h => <span key={h} className="tag">{h}</span>)}</div>
                </div>
              )}

              {/* Recommendations */}
              {r.recommendations.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Recomendaciones</p>
                  <ul className="space-y-1.5">
                    {r.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
                        <span className="text-primary mt-0.5">→</span>{rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
