import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { signout } from '../actions'
import { SyncButton } from './sync-button'
import { DashboardContent } from './dashboard-content'
import { LogOut } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

import { Meeting } from '@/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Check profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('fireflies_api_key')
    .eq('id', user.id)
    .single()

  if (!profile?.fireflies_api_key) {
    redirect('/onboarding')
  }

  const { data: meetingsData } = await supabase
    .from('meetings')
    .select('*')
    .eq('user_id', user.id)
    .order('started_at', { ascending: false })

  const meetings = (meetingsData as Meeting[]) || []

  return (
    <div className="relative min-h-screen bg-background">
      {/* Background effects */}
      <div className="fixed inset-0 bg-grid pointer-events-none" />
      <div className="fixed inset-0 bg-gradient-subtle pointer-events-none" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="group">
            <Image
              src="/beacon-logo-black.svg"
              alt="Beacon TechTorch"
              width={140}
              height={42}
              className="dark:invert group-hover:scale-105 transition-transform"
            />
          </Link>
          
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:block">
              {user.email}
            </span>
            <form action={signout}>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                <LogOut className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* Page Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-1">Meeting Insights</h1>
            <p className="text-muted-foreground">Analyze and track sentiment across your meetings</p>
          </div>
          <SyncButton />
        </div>

        <DashboardContent meetings={meetings} />
      </main>
    </div>
  )
}
