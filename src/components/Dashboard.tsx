// components/Dashboard.tsx — Velvet Insights dashboard widgets
// Destination: src/components/Dashboard.tsx
'use client'

import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { Profile, Analysis } from '@/lib/supabase'

type Props = { profile: Profile; analyses: Analysis[] }

const MOCK_CHART = [
  { day: 'Lun', score: 62 }, { day: 'Mar', score: 71 },
  { day: 'Mié', score: 68 }, { day: 'Jue', score: 85 },
  { day: 'Vie', score: 79 }, { day: 'Sáb', score: 91 },
  { day: 'Dom', score: 88 },
]

function MetricCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="metric-card"
    >
      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${color} mb-3 flex items-center justify-center`}>
        <div className="w-3 h-3 rounded-full bg-white/80" />
      </div>
      <div className="text-2xl font-bold text-text-primary">{value}</div>
      <div className="text-sm text-text-secondary mt-0.5">{label}</div>
      <div className="text-xs text-text-muted mt-1">{sub}</div>
    </motion.div>
  )
}

export default function Dashboard({ profile, analyses }: Props) {
  const completed = analyses.filter(a => a.status === 'completed')
  const avgScore  = completed.length
    ? Math.round(completed.reduce((s, a) => s + (a.result?.score ?? 0), 0) / completed.length)
    : 0
  const usagePercent = Math.round((profile.analyses_used / profile.analyses_limit) * 100)

  const platformCounts = analyses.reduce<Record<string, number>>((acc, a) => {
    acc[a.platform] = (acc[a.platform] ?? 0) + 1
    return acc
  }, {})

  const topHashtags = completed.flatMap(a => a.result?.hashtags ?? [])
    .reduce<Record<string, number>>((acc, h) => { acc[h] = (acc[h] ?? 0) + 1; return acc }, {})
  const hashtagList = Object.entries(topHashtags).sort((a,b) => b[1]-a[1]).slice(0, 8)

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h2 className="text-2xl font-bold text-text-primary">
          Hola, {profile.full_name?.split(' ')[0] ?? 'Usuario'} 👋
        </h2>
        <p className="text-text-secondary text-sm mt-1">
          Aquí tienes el resumen de tu actividad en Velvet Insights.
        </p>
      </motion.div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Análisis totales" value={String(analyses.length)} sub="Todos los tiempos" color="from-primary to-primary-dark" />
        <MetricCard label="Puntuación media" value={avgScore ? `${avgScore}/100` : '—'} sub="De análisis completados" color="from-accent-blue to-cyan-600" />
        <MetricCard label="Usos del plan" value={`${profile.analyses_used}/${profile.analyses_limit}`} sub={`${usagePercent}% utilizado`} color="from-accent-pink to-purple-600" />
        <MetricCard label="Plan activo" value={profile.plan.toUpperCase()} sub="Gestionar plan" color="from-accent-green to-teal-600" />
      </div>

      {/* Chart + Platforms */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Score trend */}
        <div className="lg:col-span-2 glass rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">Tendencia de puntuación (7 días)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={MOCK_CHART}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0,100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#1a1a24', border: '1px solid #2a2a3a', borderRadius: '0.75rem', color: '#f1f5f9' }}
                cursor={{ stroke: 'rgba(124,58,237,0.3)' }}
              />
              <Line type="monotone" dataKey="score" stroke="#7c3aed" strokeWidth={2} dot={{ fill: '#7c3aed', r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Platforms breakdown */}
        <div className="glass rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">Por plataforma</h3>
          {Object.keys(platformCounts).length === 0 ? (
            <p className="text-text-muted text-sm">Sin datos aún.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(platformCounts).map(([plat, count]) => (
                <div key={plat} className="flex items-center justify-between">
                  <span className="text-sm text-text-secondary capitalize">{plat}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 bg-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-accent-blue rounded-full"
                        style={{ width: `${(count / analyses.length) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-text-muted w-4">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hashtags */}
      {hashtagList.length > 0 && (
        <div className="glass rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">Hashtags más frecuentes</h3>
          <div className="flex flex-wrap gap-2">
            {hashtagList.map(([tag]) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        </div>
      )}

      {/* Recent analyses */}
      {analyses.length > 0 && (
        <div className="glass rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">Análisis recientes</h3>
          <div className="space-y-3">
            {analyses.slice(0, 5).map(a => (
              <div key={a.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text-primary truncate">{a.url}</p>
                  <p className="text-xs text-text-muted capitalize">{a.platform} · {new Date(a.created_at).toLocaleDateString('es-ES')}</p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {a.result && (
                    <span className={`text-sm font-semibold ${a.result.score >= 70 ? 'text-accent-green' : a.result.score >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {a.result.score}/100
                    </span>
                  )}
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    a.status === 'completed' ? 'bg-green-500/10 text-green-400' :
                    a.status === 'failed' ? 'bg-red-500/10 text-red-400' :
                    'bg-yellow-500/10 text-yellow-400'
                  }`}>
                    {a.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
