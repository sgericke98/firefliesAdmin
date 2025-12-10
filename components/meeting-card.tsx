'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { analyzeMeetingSentiment } from '@/app/actions'
import { AnalysisModal } from './analysis-modal'
import { Loader2, Calendar, Sparkles, TrendingUp, TrendingDown, Minus, Clock, Users, Building2, UserCircle, Eye, Shield } from 'lucide-react'

import { Meeting } from '@/types'

export function MeetingCard({ meeting }: { meeting: Meeting }) {
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)

    const handleAnalyze = async () => {
        setIsAnalyzing(true)
        try {
            await analyzeMeetingSentiment(meeting.id, meeting.external_meeting_id)
        } catch (e) {
            console.error(e)
            alert('Analysis failed. Check console for details.')
        } finally {
            setIsAnalyzing(false)
        }
    }

    const getSentimentIcon = () => {
        switch (meeting.sentiment_label) {
            case 'positive': return <TrendingUp className="w-3.5 h-3.5" />
            case 'negative': return <TrendingDown className="w-3.5 h-3.5" />
            default: return <Minus className="w-3.5 h-3.5" />
        }
    }

    const getSentimentBadgeClass = () => {
        switch (meeting.sentiment_label) {
            case 'positive': return 'badge-positive'
            case 'negative': return 'badge-negative'
            case 'neutral': return 'badge-neutral'
            default: return ''
        }
    }

    const getRiskBadgeClass = (score: number | null) => {
        if (!score) return ''
        if (score <= 1) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
        if (score <= 2) return 'bg-[#6d8fff]/20 text-[#6d8fff] border-[#6d8fff]/30'
        if (score <= 3) return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
        if (score <= 4) return 'bg-[#fbbf24]/20 text-[#fbbf24] border-[#fbbf24]/30'
        return 'bg-red-500/20 text-red-400 border-red-500/30'
    }

    const formatDuration = (minutes: number | null) => {
        if (!minutes) return null
        if (minutes < 60) return `${minutes}m`
        const hours = Math.floor(minutes / 60)
        const mins = minutes % 60
        return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
    }

    const isClientMeeting = meeting.meeting_type === 'client'
    const hasAnalysis = meeting.analyzed_at && meeting.analysis_data

    return (
        <>
            <Card className="group card-hover bg-card/80 border-border/50 overflow-hidden">
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <CardTitle className="text-lg font-semibold group-hover:text-[#6d8fff] transition-colors">
                                {meeting.title || 'Untitled Meeting'}
                            </CardTitle>
                            {meeting.meeting_type && (
                                <Badge 
                                    variant="outline" 
                                    className={`text-xs ${
                                        meeting.meeting_type === 'client' 
                                            ? 'bg-[#fbbf24]/20 text-[#fbbf24] border-[#fbbf24]/30' 
                                            : 'bg-[#6d8fff]/20 text-[#6d8fff] border-[#6d8fff]/30'
                                    }`}
                                >
                                    {meeting.meeting_type === 'client' ? (
                                        <><UserCircle className="w-3 h-3 mr-1" />Client</>
                                    ) : (
                                        <><Building2 className="w-3 h-3 mr-1" />Internal</>
                                    )}
                                </Badge>
                            )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>
                                    {meeting.started_at 
                                        ? new Date(meeting.started_at).toLocaleDateString('en-US', {
                                            weekday: 'short',
                                            month: 'short',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })
                                        : 'No date'}
                                </span>
                            </div>
                            {meeting.duration_minutes && (
                                <div className="flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>{formatDuration(meeting.duration_minutes)}</span>
                                </div>
                            )}
                            {meeting.participants && meeting.participants.length > 0 && (
                                <div className="flex items-center gap-1.5">
                                    <Users className="w-3.5 h-3.5" />
                                    <span>{meeting.participants.length} participant{meeting.participants.length !== 1 ? 's' : ''}</span>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        {/* Risk Score Badge */}
                        {meeting.risk_score && (
                            <Badge 
                                variant="outline" 
                                className={`${getRiskBadgeClass(meeting.risk_score)} flex items-center gap-1 px-2 py-1 text-xs`}
                            >
                                <Shield className="w-3 h-3" />
                                Risk {meeting.risk_score}/5
                            </Badge>
                        )}
                        
                        {/* Sentiment Badge */}
                        {meeting.sentiment_label ? (
                            <Badge 
                                variant="outline" 
                                className={`${getSentimentBadgeClass()} flex items-center gap-1.5 px-2.5 py-1 border font-medium`}
                            >
                                {getSentimentIcon()}
                                <span className="capitalize">{meeting.sentiment_label}</span>
                                {meeting.sentiment_score && (
                                    <span className="opacity-70">({meeting.sentiment_score})</span>
                                )}
                            </Badge>
                        ) : (
                            <Badge variant="outline" className="text-muted-foreground border-border/50">
                                Not Analyzed
                            </Badge>
                        )}
                    </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                    {/* Participants list */}
                    {meeting.participants && meeting.participants.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                            {meeting.participants.slice(0, 5).map((participant, index) => (
                                <span 
                                    key={index}
                                    className="px-2 py-0.5 text-xs rounded-full bg-muted/50 text-muted-foreground"
                                >
                                    {participant}
                                </span>
                            ))}
                            {meeting.participants.length > 5 && (
                                <span className="px-2 py-0.5 text-xs rounded-full bg-muted/50 text-muted-foreground">
                                    +{meeting.participants.length - 5} more
                                </span>
                            )}
                        </div>
                    )}

                    {meeting.sentiment_explanation && (
                        <div className="p-3 rounded-lg bg-muted/30 border border-border/30 mb-4">
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {meeting.sentiment_explanation}
                            </p>
                        </div>
                    )}
                    
                    <div className="flex items-center gap-2">
                        {/* View Analysis button - shown for analyzed meetings */}
                        {hasAnalysis && (
                            <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setIsModalOpen(true)}
                                className="border-border/50 hover:bg-muted/50"
                            >
                                <Eye className="w-4 h-4 mr-2" />
                                View Analysis
                            </Button>
                        )}

                        {/* Analyze button - only for unanalyzed CLIENT meetings */}
                        {!meeting.analyzed_at && isClientMeeting && (
                            <Button 
                                size="sm" 
                                onClick={handleAnalyze} 
                                disabled={isAnalyzing}
                                className="btn-gradient text-white"
                            >
                                {isAnalyzing ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Analyzing...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-4 h-4 mr-2" />
                                        Analyze Sentiment
                                    </>
                                )}
                            </Button>
                        )}

                        {/* Internal meeting indicator */}
                        {!meeting.analyzed_at && !isClientMeeting && (
                            <span className="text-xs text-muted-foreground">
                                Analysis available for client meetings only
                            </span>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Analysis Modal */}
            {hasAnalysis && (
                <AnalysisModal 
                    meeting={meeting} 
                    open={isModalOpen} 
                    onOpenChange={setIsModalOpen} 
                />
            )}
        </>
    )
}
