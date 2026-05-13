// components/Navbar.tsx — Velvet Insights navigation
// Destination: src/components/Navbar.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { signOut } from '@/lib/auth'
import type { Profile } from '@/lib/supabase'

type NavbarProps = { profile: Profile | null }

const NAV_LINKS = [
  { href: '/dashboard',  label: 'Panel' },
  { href: '/analyzer',   label: 'Analizador' },
  { href: '/history',    label: 'Historial' },
  { href: '/pricing',    label: 'Planes' },
]

export default function Navbar({ profile }: NavbarProps) {
  const pathname = usePathname()
  const router   = useRouter()
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleSignOut() {
    await signOut()
    router.push('/login')
  }

  const planBadge: Record<string, string> = {
    free:    'bg-border text-text-secondary',
    starter: 'bg-primary/20 text-primary-light',
    pro:     'bg-accent-blue/20 text-accent-blue',
    agency:  'bg-accent-pink/20 text-accent-pink',
  }

  return (
    <nav className="glass-strong border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent-blue flex items-center justify-center">
              <span className="text-sm font-bold text-white">V</span>
            </div>
            <span className="font-semibold text-text-primary hidden sm:block">Velvet Insights</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, label }) => (
              <Link key={href} href={href}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pathname === href
                    ? 'bg-primary/20 text-primary-light'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {profile && (
              <span className={`hidden sm:inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${planBadge[profile.plan] ?? planBadge.free}`}>
                {profile.plan.toUpperCase()}
              </span>
            )}

            {/* User dropdown */}
            <div className="relative">
              <button onClick={() => setOpen(o => !o)}
                className="flex items-center gap-2 py-1.5 px-3 rounded-xl border border-border hover:border-border-bright transition-all bg-surface-elevated">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-accent-blue flex items-center justify-center text-xs font-bold text-white">
                  {profile?.full_name?.[0]?.toUpperCase() ?? 'U'}
                </div>
                <span className="hidden sm:block text-sm text-text-secondary max-w-[120px] truncate">
                  {profile?.full_name ?? profile?.email ?? 'Usuario'}
                </span>
              </button>

              <AnimatePresence>
                {open && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="absolute right-0 mt-2 w-52 glass-strong rounded-xl border border-border shadow-2xl overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-sm font-medium text-text-primary truncate">{profile?.full_name}</p>
                      <p className="text-xs text-text-muted truncate">{profile?.email}</p>
                    </div>
                    <div className="py-1">
                      <button onClick={handleSignOut}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                        Cerrar sesión
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile hamburger */}
            <button onClick={() => setMenuOpen(o => !o)} className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>
                }
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-border py-3 space-y-1"
            >
              {NAV_LINKS.map(({ href, label }) => (
                <Link key={href} href={href} onClick={() => setMenuOpen(false)}
                  className={`block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === href ? 'bg-primary/20 text-primary-light' : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'
                  }`}
                >
                  {label}
                </Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
}
