// app/login/page.tsx — Velvet Insights Login
// Destination: app/login/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { signInWithEmail, signInWithGoogle, resetPassword } from '@/lib/auth'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resetSent, setResetSent] = useState(false)
  const [mode, setMode] = useState<'login' | 'reset'>('login')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError(null)
    const { error } = await signInWithEmail(email, password)
    if (error) { setError(error.message); setLoading(false); return }
    router.push('/dashboard')
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError(null)
    const { error } = await resetPassword(email)
    if (error) { setError(error.message) } else { setResetSent(true) }
    setLoading(false)
  }

  async function handleGoogle() {
    setLoading(true)
    await signInWithGoogle()
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent-blue flex items-center justify-center mb-3">
            <span className="text-xl font-bold text-white">V</span>
          </div>
          <h1 className="text-2xl font-bold text-text-primary">
            {mode === 'login' ? 'Bienvenido de vuelta' : 'Restablecer contraseña'}
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            {mode === 'login' ? 'Inicia sesión en Velvet Insights' : 'Te enviaremos un enlace de recuperación'}
          </p>
        </div>

        <div className="glass rounded-2xl p-8 space-y-6">
          {/* Google */}
          {mode === 'login' && (
            <button
              onClick={handleGoogle}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-border hover:border-border-bright bg-surface-elevated transition-all text-sm font-medium"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continuar con Google
            </button>
          )}

          {mode === 'login' && (
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-border" />
              <span className="text-text-muted text-xs">o con correo</span>
              <div className="flex-1 h-px bg-border" />
            </div>
          )}

          {/* Form */}
          <form onSubmit={mode === 'login' ? handleLogin : handleReset} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1.5">Correo electrónico</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                className="input-field w-full px-4 py-3 text-sm"
                placeholder="tu@correo.com" required
              />
            </div>

            {mode === 'login' && (
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Contraseña</label>
                <input
                  type="password" value={password} onChange={e => setPassword(e.target.value)}
                  className="input-field w-full px-4 py-3 text-sm"
                  placeholder="••••••••" required minLength={6}
                />
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            {resetSent && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3 text-green-400 text-sm">
                Correo enviado. Revisa tu bandeja de entrada.
              </div>
            )}

            <button
              type="submit" disabled={loading}
              className="btn-primary w-full py-3 px-4 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Procesando...' : mode === 'login' ? 'Iniciar sesión' : 'Enviar enlace'}
            </button>
          </form>

          {/* Footer links */}
          <div className="flex justify-between text-sm">
            {mode === 'login' ? (
              <>
                <button onClick={() => setMode('reset')} className="text-primary hover:text-primary-light transition-colors">
                  ¿Olvidaste tu contraseña?
                </button>
                <Link href="/register" className="text-primary hover:text-primary-light transition-colors">
                  Crear cuenta
                </Link>
              </>
            ) : (
              <button onClick={() => setMode('login')} className="text-primary hover:text-primary-light transition-colors">
                Volver al inicio de sesión
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
