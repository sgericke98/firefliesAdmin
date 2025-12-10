'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Sparkles, Loader2, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react'
import { analyzeMeetingSentiment } from '@/app/actions'
import { Meeting } from '@/types'

interface BulkAnalyzeButtonProps {
  meetings: Meeting[]
}

interface ProgressState {
  current: number
  total: number
  currentTitle: string
}

export function BulkAnalyzeButton({ meetings }: BulkAnalyzeButtonProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [progress, setProgress] = useState<ProgressState>({ current: 0, total: 0, currentTitle: '' })
  const [result, setResult] = useState<{
    analyzed: number
    failed: number
    results: { id: string; title: string; success: boolean; error?: string }[]
  } | null>(null)

  const unanalyzedCount = meetings.length

  const handleBulkAnalyze = async () => {
    setIsAnalyzing(true)
    setResult(null)
    setProgress({ current: 0, total: meetings.length, currentTitle: '' })
    
    const results: { id: string; title: string; success: boolean; error?: string }[] = []
    let analyzed = 0
    let failed = 0

    for (let i = 0; i < meetings.length; i++) {
      const meeting = meetings[i]
      const title = meeting.title || 'Untitled Meeting'
      
      // Update progress before analyzing
      setProgress({ 
        current: i, 
        total: meetings.length, 
        currentTitle: title 
      })

      try {
        await analyzeMeetingSentiment(meeting.id, meeting.external_meeting_id)
        analyzed++
        results.push({ id: meeting.id, title, success: true })
      } catch (error: any) {
        failed++
        results.push({ 
          id: meeting.id, 
          title, 
          success: false, 
          error: error.message || 'Analysis failed'
        })
        console.error(`Failed to analyze meeting ${meeting.id}:`, error)
      }
    }

    // Final progress update
    setProgress({ current: meetings.length, total: meetings.length, currentTitle: '' })
    
    setResult({ analyzed, failed, results })
    setIsAnalyzing(false)
  }

  // Don't show button if no unanalyzed meetings
  if (unanalyzedCount === 0 && !result) {
    return null
  }

  const progressPercentage = progress.total > 0 
    ? Math.round((progress.current / progress.total) * 100) 
    : 0

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <AlertDialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm"
          className="border-[#a78bfa]/30 bg-[#a78bfa]/10 text-[#a78bfa] hover:bg-[#a78bfa]/20 hover:text-[#a78bfa]"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Analyze All ({unanalyzedCount})
        </Button>
      </AlertDialogTrigger>
      
      <AlertDialogContent className="bg-background/95 backdrop-blur-lg border-border/50">
        {!isAnalyzing && !result ? (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#a78bfa]" />
                Bulk Analyze Meetings
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-3">
                <p>
                  You have <span className="font-semibold text-foreground">{unanalyzedCount} unanalyzed client meeting{unanalyzedCount !== 1 ? 's' : ''}</span> matching your current filters.
                </p>
                <p>
                  This will analyze all of them using the TechTorch sentiment analysis prompt. Each meeting will be processed sequentially to avoid rate limits.
                </p>
                <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-amber-200">
                    This may take several minutes depending on the number of meetings. OpenAI API costs will apply for each analysis (~$0.02-0.05 per meeting).
                  </p>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="border-border/50">Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleBulkAnalyze}
                className="btn-gradient text-white"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Analyze {unanalyzedCount} Meeting{unanalyzedCount !== 1 ? 's' : ''}
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        ) : isAnalyzing ? (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 text-[#a78bfa] animate-spin" />
                Analyzing Meetings...
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-4">
                <p>
                  Please wait while we analyze your meetings. This may take a few minutes.
                </p>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium text-foreground">{progress.current}/{progress.total}</span>
                  </div>
                  <Progress value={progressPercentage} className="h-2" />
                  {progress.currentTitle && (
                    <div className="p-3 rounded-lg bg-[#a78bfa]/10 border border-[#a78bfa]/20">
                      <p className="text-xs text-muted-foreground mb-1">Currently analyzing:</p>
                      <p className="text-sm font-medium text-foreground truncate">{progress.currentTitle}</p>
                    </div>
                  )}
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
          </>
        ) : result ? (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                {result.failed === 0 ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : result.analyzed === 0 ? (
                  <XCircle className="w-5 h-5 text-red-400" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                )}
                Analysis Complete
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <p className="text-2xl font-bold text-emerald-400">{result.analyzed}</p>
                    <p className="text-xs text-muted-foreground">Analyzed</p>
                  </div>
                  <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-center">
                    <p className="text-2xl font-bold text-red-400">{result.failed}</p>
                    <p className="text-xs text-muted-foreground">Failed</p>
                  </div>
                </div>
                
                {result.failed > 0 && (
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    <p className="text-xs font-medium text-muted-foreground">Failed meetings:</p>
                    {result.results.filter(r => !r.success).map((r, i) => (
                      <div key={i} className="p-2 rounded bg-red-500/10 text-xs">
                        <p className="font-medium text-red-400">{r.title}</p>
                        <p className="text-muted-foreground">{r.error}</p>
                      </div>
                    ))}
                  </div>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogAction 
                onClick={() => {
                  setIsDialogOpen(false)
                  setResult(null)
                  // Refresh the page to show updated data
                  window.location.reload()
                }}
              >
                Done
              </AlertDialogAction>
            </AlertDialogFooter>
          </>
        ) : null}
      </AlertDialogContent>
    </AlertDialog>
  )
}
