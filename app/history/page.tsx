// app/history/page.tsx — Velvet Insights History with CSV export
// Destination: app/history/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase-client'
import AnalysisCard from '@/components/AnalysisCard'
import type { Analysis } from '@/lib/supabase-client'

const PLATFORM_OPTIONS = ['Todas','instagram','tiktok','youtube','twitter','linkedin','other']

function exportCsv(rows: Analysis[]) {
  const headers = ['ID','URL','Plataforma','Categoría','Estado','Puntuación','Sentimiento','Engagement%','Alcance','Fecha']
  const lines = rows.map(a => [
    a.id, a.url, a.platform, a.category, a.status,
    a.result?.score ?? '',
    a.result?.sentiment ?? '',
    a.result?.engagement_rate ?? '',
    a.result?.reach_estimate ?? '',
    new Date(a.created_at).toLocaleString('es-ES'),
  ].map(v => `"${String(v).replace(/"/g,'""')}"`).join(','))

  const blob = new Blob([[headers.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url; a.download = `velvet-historial-${Date.now()}.csv`; a.click()
  URL.revokeObjectURL(url)
}

export default function HistoryPage() {
  const [analyses, setAnalyses]   = useState<Analysis[]>([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [platform, setPlatform]   = useState('Todas')

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      supabase
        .from('analyses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          setAnalyses((data ?? []) as Analysis[])
          setLoading(false)
        })
    })
  }, [])

  const filtered = analyses.filter(a => {
    const matchPlatform = platform === 'Todas' || a.platform === platform
    const q = search.toLowerCase()
    const matchSearch  = !q || a.url.toLowerCase().includes(q) || a.category?.toLowerCase().includes(q)
    return matchPlatform && matchSearch
  })

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Historial</h1>
          <p className="text-text-secondary text-sm mt-1">{analyses.length} análisis en total</p>
        </div>
        {analyses.length > 0 && (
          <button onClick={() => exportCsv(filtered)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border hover:border-border-bright bg-surface-elevated text-sm text-text-secondary hover:text-text-primary transition-all">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Exportar CSV
          </button>
        )}
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-3">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          className="input-field flex-1 px-4 py-2.5 text-sm" placeholder="Buscar por URL o categoría..." />
        <div className="flex flex-wrap gap-2">
          {PLATFORM_OPTIONS.map(p => (
            <button key={p} onClick={() => setPlatform(p)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all border ${
                platform === p
                  ? 'bg-primary/20 text-primary-light border-primary/40'
                  : 'border-border text-text-secondary hover:border-border-bright'
              }`}
            >{p}</button>
          ))}
        </div>
      </motion.div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="glass rounded-2xl h-20 shimmer" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-text-muted">No hay análisis que coincidan.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <AnalysisCard analysis={a} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
