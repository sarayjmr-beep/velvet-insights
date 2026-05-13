// app/analyzer/page.tsx — Velvet Insights Analyzer
// Destination: app/analyzer/page.tsx
'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase-client'
import AnalysisCard from '@/components/AnalysisCard'
import type { Analysis } from '@/lib/supabase-client'

const PLATFORMS = ['instagram','tiktok','youtube','twitter','linkedin','other']
const CATEGORIES = ['Marketing','Educación','Entretenimiento','Producto','Noticias','Lifestyle','Deportes','Tecnología']

export default function AnalyzerPage() {
  const [url, setUrl]           = useState('')
  const [platform, setPlatform] = useState('instagram')
  const [category, setCategory] = useState('Marketing')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [result, setResult]     = useState<Analysis | null>(null)

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim()) return
    setLoading(true); setError(null); setResult(null)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), platform, category }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Error al analizar')
      setResult(data.analysis as Analysis)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-text-primary">Analizador de contenido</h1>
        <p className="text-text-secondary mt-2">Pega la URL de tu publicación y obtén un análisis detallado con IA.</p>
      </motion.div>

      {/* Form */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="glass rounded-2xl p-6 space-y-5">
        <form onSubmit={handleAnalyze} className="space-y-5">
          {/* URL */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">URL de la publicación</label>
            <input
              type="url" value={url} onChange={e => setUrl(e.target.value)}
              className="input-field w-full px-4 py-3 text-sm"
              placeholder="https://www.instagram.com/p/..." required
            />
          </div>

          {/* Platform chips */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Plataforma</label>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map(p => (
                <button key={p} type="button" onClick={() => setPlatform(p)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all border ${
                    platform === p
                      ? 'bg-primary/20 text-primary-light border-primary/40'
                      : 'border-border text-text-secondary hover:border-border-bright hover:text-text-primary'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Category chips */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Categoría</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(c => (
                <button key={c} type="button" onClick={() => setCategory(c)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                    category === c
                      ? 'bg-accent-blue/20 text-accent-blue border-accent-blue/40'
                      : 'border-border text-text-secondary hover:border-border-bright hover:text-text-primary'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">{error}</div>
          )}

          <button type="submit" disabled={loading || !url.trim()}
            className="btn-primary w-full py-3 px-6 text-sm disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z"/>
                </svg>
                Analizando...
              </span>
            ) : 'Analizar contenido'}
          </button>
        </form>
      </motion.div>

      {/* Loading shimmer */}
      {loading && (
        <div className="space-y-3">
          {[1,2].map(i => (
            <div key={i} className="glass rounded-2xl p-5 h-24 shimmer" />
          ))}
        </div>
      )}

      {/* Result */}
      {result && !loading && <AnalysisCard analysis={result} />}
    </div>
  )
}
