import { createServerClient } from '@/lib/supabase'
import { cookies } from 'next/headers'
import Dashboard from '@/components/Dashboard'
import Navbar from '@/components/Navbar'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = createServerClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return null
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: analyses } = await supabase
    .from('analyses')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-background">
      <Navbar profile={profile} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {profile ? (
          <Dashboard profile={profile} analyses={analyses || []} />
        ) : (
          <div className="text-center py-20">
            <p className="text-text-secondary">Cargando...</p>
          </div>
        )}
      </main>
    </div>
  )
}