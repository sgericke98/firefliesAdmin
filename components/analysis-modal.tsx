'use client'

import { useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  Copy,
  Check,
  AlertCircle,
  ListChecks,
  Quote,
  Shield,
  Calendar,
  Clock,
  Users,
  Sparkles,
  MessageSquareQuote,
  Target,
  ArrowUpRight,
  CircleDot
} from 'lucide-react'
import { MeetingAnalysis, Meeting } from '@/types'

interface AnalysisModalProps {
  meeting: Meeting
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AnalysisModal({ meeting, open, onOpenChange }: AnalysisModalProps) {
  const analysis = meeting.analysis_data as MeetingAnalysis | null
  const [copiedQuote, setCopiedQuote] = useState<string | null>(null)

  if (!analysis) return null

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedQuote(text)
    setTimeout(() => setCopiedQuote(null), 2000)
  }

  // Sentiment color based on score (1 = positive/green, 100 = negative/red)
  const getSentimentColor = (score: number) => {
    if (score <= 25) return { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30', label: 'Very Positive' }
    if (score <= 50) return { bg: 'bg-[#6d8fff]/20', text: 'text-[#6d8fff]', border: 'border-[#6d8fff]/30', label: 'Positive' }
    if (score <= 75) return { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30', label: 'Neutral' }
    return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', label: 'Negative' }
  }

  // Risk color based on score (1 = low/green, 5 = high/red)
  const getRiskColor = (score: number) => {
    if (score <= 1) return { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30', label: 'No Risk', ring: 'ring-emerald-500/30' }
    if (score <= 2) return { bg: 'bg-[#6d8fff]/20', text: 'text-[#6d8fff]', border: 'border-[#6d8fff]/30', label: 'Low Risk', ring: 'ring-[#6d8fff]/30' }
    if (score <= 3) return { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/30', label: 'Medium Risk', ring: 'ring-amber-500/30' }
    if (score <= 4) return { bg: 'bg-[#fbbf24]/20', text: 'text-[#fbbf24]', border: 'border-[#fbbf24]/30', label: 'High Risk', ring: 'ring-[#fbbf24]/30' }
    return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', label: 'Critical Risk', ring: 'ring-red-500/30' }
  }

  const sentimentColors = getSentimentColor(analysis.sentiment.score)
  const riskColors = getRiskColor(analysis.riskAssessment.score)

  // Issue type badge colors
  const getIssueColor = (type: string) => {
    const colors: Record<string, string> = {
      'UX issue': 'bg-[#a78bfa]/20 text-[#a78bfa] border-[#a78bfa]/30',
      'Missing feature': 'bg-[#6d8fff]/20 text-[#6d8fff] border-[#6d8fff]/30',
      'Unclear expectations': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      'Misalignment': 'bg-[#fbbf24]/20 text-[#fbbf24] border-[#fbbf24]/30',
      'Process issue': 'bg-[#22d3ee]/20 text-[#22d3ee] border-[#22d3ee]/30',
      'Data issue': 'bg-pink-500/20 text-pink-400 border-pink-500/30',
      'Roadblocks / blockers': 'bg-red-500/20 text-red-400 border-red-500/30',
    }
    return colors[type] || 'bg-slate-500/20 text-slate-400 border-slate-500/30'
  }

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return null
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
  }

  const totalQuotes = analysis.approvalQuotes.length + analysis.disapprovalQuotes.length

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        side="right" 
        className="w-full sm:max-w-xl md:max-w-2xl p-0 bg-background/98 backdrop-blur-xl border-l border-border/50 flex flex-col"
      >
        {/* Header */}
        <div className="relative overflow-hidden">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#6d8fff]/10 via-[#a78bfa]/5 to-transparent" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#6d8fff]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          
          <SheetHeader className="relative px-6 pt-6 pb-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-[#6d8fff] to-[#a78bfa] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <SheetTitle className="text-lg font-semibold leading-tight truncate pr-8">
                  {meeting.title || 'Untitled Meeting'}
                </SheetTitle>
                <SheetDescription className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  {meeting.started_at && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(meeting.started_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  )}
                  {meeting.duration_minutes && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDuration(meeting.duration_minutes)}
                    </span>
                  )}
                  {meeting.participants && meeting.participants.length > 0 && (
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {meeting.participants.length} participants
                    </span>
                  )}
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          {/* Quick Stats Bar */}
          <div className="relative px-6 pb-4">
            <div className="flex gap-2">
              {/* Sentiment Pill */}
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${sentimentColors.bg} ${sentimentColors.border} border`}>
                {analysis.sentiment.score <= 50 ? (
                  <TrendingUp className={`w-3.5 h-3.5 ${sentimentColors.text}`} />
                ) : (
                  <TrendingDown className={`w-3.5 h-3.5 ${sentimentColors.text}`} />
                )}
                <span className={`text-xs font-medium ${sentimentColors.text}`}>
                  {sentimentColors.label}
                </span>
                <span className={`text-xs opacity-70 ${sentimentColors.text}`}>
                  ({analysis.sentiment.score}/100)
                </span>
              </div>
              
              {/* Risk Pill */}
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${riskColors.bg} ${riskColors.border} border`}>
                <Shield className={`w-3.5 h-3.5 ${riskColors.text}`} />
                <span className={`text-xs font-medium ${riskColors.text}`}>
                  {riskColors.label}
                </span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Tabs Content */}
        <Tabs defaultValue="overview" className="flex-1 flex flex-col min-h-0">
          <div className="px-6 pt-4">
            <TabsList className="w-full h-10 p-1 bg-muted/50 rounded-xl">
              <TabsTrigger value="overview" className="flex-1 rounded-lg text-xs font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <Target className="w-3.5 h-3.5 mr-1.5" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="quotes" className="flex-1 rounded-lg text-xs font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <MessageSquareQuote className="w-3.5 h-3.5 mr-1.5" />
                Quotes
                {totalQuotes > 0 && (
                  <Badge variant="secondary" className="ml-1.5 h-4 px-1 text-[10px] bg-muted-foreground/20">
                    {totalQuotes}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="issues" className="flex-1 rounded-lg text-xs font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
                Issues
                {analysis.issues.length > 0 && (
                  <Badge variant="secondary" className="ml-1.5 h-4 px-1 text-[10px] bg-muted-foreground/20">
                    {analysis.issues.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="actions" className="flex-1 rounded-lg text-xs font-medium data-[state=active]:bg-background data-[state=active]:shadow-sm">
                <ListChecks className="w-3.5 h-3.5 mr-1.5" />
                Actions
                {analysis.nextSteps.length > 0 && (
                  <Badge variant="secondary" className="ml-1.5 h-4 px-1 text-[10px] bg-muted-foreground/20">
                    {analysis.nextSteps.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="flex-1 mt-4">
            <div className="px-6 pb-6">
              {/* Overview Tab */}
              <TabsContent value="overview" className="mt-0 space-y-4">
                {/* Sentiment Card */}
                <div className={`p-4 rounded-xl border ${sentimentColors.bg} ${sentimentColors.border}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {analysis.sentiment.score <= 50 ? (
                        <div className={`p-2 rounded-lg ${sentimentColors.bg}`}>
                          <TrendingUp className={`w-5 h-5 ${sentimentColors.text}`} />
                        </div>
                      ) : (
                        <div className={`p-2 rounded-lg ${sentimentColors.bg}`}>
                          <TrendingDown className={`w-5 h-5 ${sentimentColors.text}`} />
                        </div>
                      )}
                      <div>
                        <h3 className="text-sm font-semibold">Client Sentiment</h3>
                        <p className="text-xs text-muted-foreground">How the client feels about the project</p>
                      </div>
                    </div>
                    <div className={`text-3xl font-bold ${sentimentColors.text}`}>
                      {analysis.sentiment.score}
                      <span className="text-lg font-normal opacity-50">/100</span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {analysis.sentiment.justification}
                  </p>
                  <p className="text-[10px] text-muted-foreground/50 mt-3 flex items-center gap-1">
                    <CircleDot className="w-3 h-3" />
                    Scale: 1 = very positive, 100 = very negative
                  </p>
                </div>

                {/* Risk Card */}
                <div className={`p-4 rounded-xl border ${riskColors.bg} ${riskColors.border}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${riskColors.bg}`}>
                        <Shield className={`w-5 h-5 ${riskColors.text}`} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold">Relationship Risk</h3>
                        <p className="text-xs text-muted-foreground">Risk of client churn or escalation</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Risk level indicator */}
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((level) => (
                          <div
                            key={level}
                            className={`w-2 h-6 rounded-full transition-all ${
                              level <= analysis.riskAssessment.score
                                ? `${riskColors.bg} ${riskColors.border} border-2`
                                : 'bg-muted/30'
                            }`}
                          />
                        ))}
                      </div>
                      <span className={`text-lg font-bold ${riskColors.text}`}>
                        {analysis.riskAssessment.score}/5
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {analysis.riskAssessment.explanation}
                  </p>
                </div>

                {/* Quick Summary */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                    <div className="text-2xl font-bold text-emerald-400">{analysis.approvalQuotes.length}</div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Positive</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                    <div className="text-2xl font-bold text-amber-400">{analysis.disapprovalQuotes.length}</div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Concerns</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#a78bfa]/10 border border-[#a78bfa]/20 text-center">
                    <div className="text-2xl font-bold text-[#a78bfa]">{analysis.issues.length}</div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wide">Issues</div>
                  </div>
                </div>
              </TabsContent>

              {/* Quotes Tab */}
              <TabsContent value="quotes" className="mt-0 space-y-4">
                {/* Approval Quotes */}
                {analysis.approvalQuotes.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <h3 className="text-sm font-semibold text-emerald-400">Positive Feedback</h3>
                      <Badge variant="outline" className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-[10px]">
                        {analysis.approvalQuotes.length}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      {analysis.approvalQuotes.map((quote, index) => (
                        <QuoteCard 
                          key={index} 
                          quote={quote} 
                          variant="positive"
                          onCopy={copyToClipboard}
                          isCopied={copiedQuote === quote}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Disapproval Quotes */}
                {analysis.disapprovalQuotes.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <AlertCircle className="w-4 h-4 text-amber-400" />
                      <h3 className="text-sm font-semibold text-amber-400">Concerns & Challenges</h3>
                      <Badge variant="outline" className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-[10px]">
                        {analysis.disapprovalQuotes.length}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      {analysis.disapprovalQuotes.map((item, index) => (
                        <QuoteCard 
                          key={index} 
                          quote={item.quote} 
                          variant={item.isSoftSignal ? 'soft' : 'negative'}
                          isSoftSignal={item.isSoftSignal}
                          onCopy={copyToClipboard}
                          isCopied={copiedQuote === item.quote}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty state */}
                {analysis.approvalQuotes.length === 0 && analysis.disapprovalQuotes.length === 0 && (
                  <EmptyState 
                    icon={<Quote className="w-8 h-8" />}
                    title="No quotes found"
                    description="No significant quotes were extracted from this meeting."
                  />
                )}
              </TabsContent>

              {/* Issues Tab */}
              <TabsContent value="issues" className="mt-0 space-y-3">
                {analysis.issues.length > 0 ? (
                  analysis.issues.map((issue, index) => (
                    <div 
                      key={index} 
                      className="p-4 rounded-xl bg-card border border-border/50 hover:border-border transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-[#a78bfa]/10 flex items-center justify-center">
                          <AlertTriangle className="w-4 h-4 text-[#a78bfa]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <Badge variant="outline" className={`${getIssueColor(issue.type)} text-[10px]`}>
                              {issue.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-foreground leading-relaxed">
                            {issue.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyState 
                    icon={<CheckCircle2 className="w-8 h-8" />}
                    title="No issues identified"
                    description="No significant issues were raised in this meeting. Great job!"
                  />
                )}
              </TabsContent>

              {/* Actions Tab */}
              <TabsContent value="actions" className="mt-0 space-y-2">
                {analysis.nextSteps.length > 0 ? (
                  analysis.nextSteps.map((step, index) => (
                    <div 
                      key={index} 
                      className="group flex items-start gap-3 p-3 rounded-xl bg-card border border-border/50 hover:border-[#6d8fff]/30 hover:bg-[#6d8fff]/5 transition-all cursor-default"
                    >
                      <div className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-[#6d8fff]/20 to-[#a78bfa]/20 text-[#6d8fff] text-sm font-semibold group-hover:from-[#6d8fff]/30 group-hover:to-[#a78bfa]/30 transition-colors">
                        {index + 1}
                      </div>
                      <div className="flex-1 pt-0.5">
                        <p className="text-sm text-foreground leading-relaxed">{step}</p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-1" />
                    </div>
                  ))
                ) : (
                  <EmptyState 
                    icon={<ListChecks className="w-8 h-8" />}
                    title="No action items"
                    description="No specific next steps were identified for this meeting."
                  />
                )}
              </TabsContent>
            </div>
          </ScrollArea>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}

// Quote card component
function QuoteCard({ 
  quote, 
  variant, 
  isSoftSignal,
  onCopy,
  isCopied
}: { 
  quote: string
  variant: 'positive' | 'negative' | 'soft'
  isSoftSignal?: boolean
  onCopy: (text: string) => void
  isCopied: boolean
}) {
  const variantStyles = {
    positive: {
      border: 'border-l-emerald-500',
      bg: 'bg-emerald-500/5 hover:bg-emerald-500/10',
      icon: 'text-emerald-400/50'
    },
    negative: {
      border: 'border-l-red-500',
      bg: 'bg-red-500/5 hover:bg-red-500/10',
      icon: 'text-red-400/50'
    },
    soft: {
      border: 'border-l-amber-500',
      bg: 'bg-amber-500/5 hover:bg-amber-500/10',
      icon: 'text-amber-400/50'
    }
  }

  const styles = variantStyles[variant]

  return (
    <div className={`group relative p-3 rounded-xl border-l-4 ${styles.border} ${styles.bg} border border-border/30 transition-colors`}>
      <div className="flex items-start gap-2.5">
        <Quote className={`w-4 h-4 shrink-0 mt-0.5 ${styles.icon}`} />
        <p className="text-sm text-foreground/90 leading-relaxed flex-1">&ldquo;{quote}&rdquo;</p>
        <Button
          variant="ghost"
          size="sm"
          className="opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7 p-0 -mr-1 -mt-0.5"
          onClick={() => onCopy(quote)}
        >
          {isCopied ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-muted-foreground" />
          )}
        </Button>
      </div>
      {isSoftSignal && (
        <Badge variant="outline" className="mt-2 bg-amber-500/20 text-amber-400 border-amber-500/30 text-[10px]">
          Soft Signal
        </Badge>
      )}
    </div>
  )
}

// Empty state component
function EmptyState({ 
  icon, 
  title, 
  description 
}: { 
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground/50 mb-4">
        {icon}
      </div>
      <h3 className="text-sm font-medium mb-1">{title}</h3>
      <p className="text-xs text-muted-foreground max-w-xs">{description}</p>
    </div>
  )
}
