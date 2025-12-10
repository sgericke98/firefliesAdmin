'use client'

import { useState } from 'react'
import { syncMeetings } from '../actions'
import { RefreshCw, Check } from 'lucide-react'

export function SyncButton() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{ success?: boolean; synced?: number; error?: string } | null>(null)

  async function handleSync() {
    setIsLoading(true)
    setResult(null)
    
    const res = await syncMeetings()
    setResult(res)
    setIsLoading(false)
    
    // Clear success message after 3 seconds
    if (res.success) {
      setTimeout(() => setResult(null), 3000)
    }
  }

  return (
    <div className="flex items-center gap-3">
      {result?.success && (
        <span className="text-sm text-green-400 flex items-center gap-1">
          <Check className="w-4 h-4" />
          {result.synced === 0 ? 'Already up to date' : `Synced ${result.synced} meetings`}
        </span>
      )}
      {result?.error && (
        <span className="text-sm text-red-400">
          {result.error}
        </span>
      )}
      <button
        onClick={handleSync}
        disabled={isLoading}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-beacon text-white font-medium transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        {isLoading ? 'Syncing...' : 'Sync Meetings'}
      </button>
    </div>
  )
}
