'use client'

import { useState, useMemo } from 'react'
import { MeetingCard } from '@/components/meeting-card'
import { BulkAnalyzeButton } from '@/components/bulk-analyze-button'
import { Meeting } from '@/types'
import { Calendar, Building2, UserCircle, BarChart3, Filter, CalendarDays, List, Layers } from 'lucide-react'
import { SyncButton } from './sync-button'
import { getClientDomains } from '@/lib/fireflies'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type MeetingTypeFilter = 'all' | 'client' | 'internal'
type DateFilter = '7d' | '30d' | '90d' | 'all'
type ViewMode = 'list' | 'grouped'

interface DashboardContentProps {
  meetings: Meeting[]
}

export function DashboardContent({ meetings }: DashboardContentProps) {
  // Default: client meetings, last 7 days, grouped view
  const [typeFilter, setTypeFilter] = useState<MeetingTypeFilter>('client')
  const [dateFilter, setDateFilter] = useState<DateFilter>('7d')
  const [viewMode, setViewMode] = useState<ViewMode>('grouped')
  const [clientFilter, setClientFilter] = useState<string>('all')

  // Get all unique client domains from all meetings (for the filter dropdown)
  const allClientDomains = useMemo(() => {
    const domains = new Set<string>()
    meetings.forEach(meeting => {
      const clientDomains = getClientDomains(meeting.participants)
      clientDomains.forEach(domain => domains.add(domain))
    })
    // Sort by number of meetings per domain
    const domainCounts: Record<string, number> = {}
    meetings.forEach(meeting => {
      const clientDomains = getClientDomains(meeting.participants)
      clientDomains.forEach(domain => {
        domainCounts[domain] = (domainCounts[domain] || 0) + 1
      })
    })
    return Array.from(domains).sort((a, b) => (domainCounts[b] || 0) - (domainCounts[a] || 0))
  }, [meetings])

  // Filter meetings
  const filteredMeetings = useMemo(() => {
    let filtered = meetings

    // Filter by type
    if (typeFilter !== 'all') {
      filtered = filtered.filter(m => m.meeting_type === typeFilter)
    }

    // Filter by date
    if (dateFilter !== 'all') {
      const now = new Date()
      const days = dateFilter === '7d' ? 7 : dateFilter === '30d' ? 30 : 90
      const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
      filtered = filtered.filter(m => {
        if (!m.started_at) return false
        return new Date(m.started_at) >= cutoff
      })
    }

    // Filter by client domain
    if (clientFilter !== 'all') {
      filtered = filtered.filter(m => {
        const domains = getClientDomains(m.participants)
        return domains.includes(clientFilter)
      })
    }

    return filtered
  }, [meetings, typeFilter, dateFilter, clientFilter])

  // Group meetings by client domain (for client meetings)
  const meetingsByClient = useMemo(() => {
    const groups: Record<string, Meeting[]> = {}
    
    filteredMeetings.forEach(meeting => {
      const domains = getClientDomains(meeting.participants)
      
      if (domains.length === 0) {
        // No external domain found - put in "Unknown" group
        if (!groups['Unknown']) groups['Unknown'] = []
        groups['Unknown'].push(meeting)
      } else {
        // Add to each domain's group (supports meetings with multiple clients)
        domains.forEach(domain => {
          if (!groups[domain]) groups[domain] = []
          groups[domain].push(meeting)
        })
      }
    })
    
    // Sort groups by number of meetings (descending)
    const sortedGroups: Record<string, Meeting[]> = {}
    Object.keys(groups)
      .sort((a, b) => {
        // Put "Unknown" at the end
        if (a === 'Unknown') return 1
        if (b === 'Unknown') return -1
        return groups[b].length - groups[a].length
      })
      .forEach(key => {
        sortedGroups[key] = groups[key]
      })
    
    return sortedGroups
  }, [filteredMeetings])

  const clientCount = Object.keys(meetingsByClient).length

  // Calculate stats from ALL meetings (not filtered)
  const totalMeetings = meetings.length
  const internalMeetings = meetings.filter(m => m.meeting_type === 'internal').length
  const clientMeetings = meetings.filter(m => m.meeting_type === 'client').length
  const analyzedMeetings = meetings.filter(m => m.analyzed_at).length
  const unanalyzedClientMeetings = meetings.filter(m => m.meeting_type === 'client' && !m.analyzed_at).length

  // Stats from filtered meetings
  const filteredCount = filteredMeetings.length

  // Get unanalyzed client meetings from filtered results (for bulk analyze)
  const unanalyzedFilteredMeetings = useMemo(() => {
    return filteredMeetings.filter(m => m.meeting_type === 'client' && !m.analyzed_at)
  }, [filteredMeetings])

  return (
    <>
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard 
          icon={<Calendar className="w-5 h-5" />}
          label="Total"
          value={totalMeetings}
          color="slate"
        />
        <StatCard 
          icon={<Building2 className="w-5 h-5" />}
          label="Internal"
          value={internalMeetings}
          color="blue"
          active={typeFilter === 'internal'}
          onClick={() => {
            const newType = typeFilter === 'internal' ? 'all' : 'internal'
            setTypeFilter(newType)
            if (newType === 'internal') setClientFilter('all')
          }}
        />
        <StatCard 
          icon={<UserCircle className="w-5 h-5" />}
          label="Client"
          value={clientMeetings}
          color="orange"
          active={typeFilter === 'client'}
          onClick={() => setTypeFilter(typeFilter === 'client' ? 'all' : 'client')}
        />
        <StatCard 
          icon={<BarChart3 className="w-5 h-5" />}
          label="Analyzed"
          value={analyzedMeetings}
          color="purple"
        />
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6 p-4 rounded-2xl bg-card/50 border border-dashed border-border/30">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Filter className="w-4 h-4" />
          <span>Filters:</span>
        </div>
        
        {/* Type Filter */}
        <div className="flex items-center gap-1 p-1 rounded-full bg-muted/50">
          <FilterButton 
            active={typeFilter === 'all'} 
            onClick={() => setTypeFilter('all')}
          >
            All Types
          </FilterButton>
          <FilterButton 
            active={typeFilter === 'client'} 
            onClick={() => setTypeFilter('client')}
            color="orange"
          >
            <UserCircle className="w-3.5 h-3.5 mr-1" />
            Client
          </FilterButton>
          <FilterButton 
            active={typeFilter === 'internal'} 
            onClick={() => {
              setTypeFilter('internal')
              setClientFilter('all') // Reset client filter when switching to internal
            }}
            color="blue"
          >
            <Building2 className="w-3.5 h-3.5 mr-1" />
            Internal
          </FilterButton>
        </div>

        {/* Date Filter */}
        <div className="flex items-center gap-1 p-1 rounded-full bg-muted/50">
          <FilterButton 
            active={dateFilter === '7d'} 
            onClick={() => setDateFilter('7d')}
          >
            <CalendarDays className="w-3.5 h-3.5 mr-1" />
            7 days
          </FilterButton>
          <FilterButton 
            active={dateFilter === '30d'} 
            onClick={() => setDateFilter('30d')}
          >
            30 days
          </FilterButton>
          <FilterButton 
            active={dateFilter === '90d'} 
            onClick={() => setDateFilter('90d')}
          >
            90 days
          </FilterButton>
          <FilterButton 
            active={dateFilter === 'all'} 
            onClick={() => setDateFilter('all')}
          >
            All time
          </FilterButton>
        </div>

        {/* Client Filter (only show when client type is selected or all types) */}
        {typeFilter !== 'internal' && allClientDomains.length > 0 && (
          <Select value={clientFilter} onValueChange={setClientFilter}>
            <SelectTrigger className="w-[180px] h-9 rounded-full bg-muted/50 border-0">
              <UserCircle className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
              <SelectValue placeholder="All Clients" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Clients</SelectItem>
              {allClientDomains.map(domain => (
                <SelectItem key={domain} value={domain}>
                  {domain}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {/* View Mode Toggle (only show for client meetings) */}
        {typeFilter === 'client' && (
          <div className="flex items-center gap-1 p-1 rounded-full bg-muted/50">
            <FilterButton 
              active={viewMode === 'grouped'} 
              onClick={() => setViewMode('grouped')}
            >
              <Layers className="w-3.5 h-3.5 mr-1" />
              By Client
            </FilterButton>
            <FilterButton 
              active={viewMode === 'list'} 
              onClick={() => setViewMode('list')}
            >
              <List className="w-3.5 h-3.5 mr-1" />
              List
            </FilterButton>
          </div>
        )}

        {/* Results count & Bulk Analyze */}
        <div className="ml-auto flex items-center gap-3">
          <div className="text-sm text-muted-foreground">
            {typeFilter === 'client' && viewMode === 'grouped' ? (
              <>
                <span className="font-medium text-foreground">{clientCount}</span> client{clientCount !== 1 ? 's' : ''} · {' '}
              </>
            ) : null}
            <span className="font-medium text-foreground">{filteredCount}</span> meeting{filteredCount !== 1 ? 's' : ''}
          </div>
          <BulkAnalyzeButton meetings={unanalyzedFilteredMeetings} />
        </div>
      </div>

      {/* Meetings List */}
      <div className="space-y-4">
        {filteredMeetings.length > 0 ? (
          typeFilter === 'client' && viewMode === 'grouped' ? (
            <ClientGroupedView meetingsByClient={meetingsByClient} />
          ) : (
            <div className="grid gap-4">
              {filteredMeetings.map((meeting) => (
                <MeetingCard key={meeting.id} meeting={meeting} />
              ))}
            </div>
          )
        ) : (
          <EmptyState typeFilter={typeFilter} dateFilter={dateFilter} />
        )}
      </div>
    </>
  )
}

// Client grouped accordion view
function ClientGroupedView({ meetingsByClient }: { meetingsByClient: Record<string, Meeting[]> }) {
  const clientDomains = Object.keys(meetingsByClient)
  
  // Calculate average sentiment for each client
  const getClientSentiment = (meetings: Meeting[]) => {
    const analyzedMeetings = meetings.filter(m => m.sentiment_score !== null)
    if (analyzedMeetings.length === 0) return null
    const avgScore = analyzedMeetings.reduce((sum, m) => sum + (m.sentiment_score ?? 0), 0) / analyzedMeetings.length
    return avgScore
  }

  const getSentimentColor = (score: number | null) => {
    if (score === null) return 'bg-muted text-muted-foreground'
    if (score <= 25) return 'bg-emerald-500/20 text-emerald-400'
    if (score <= 50) return 'bg-blue-500/20 text-blue-400'
    if (score <= 75) return 'bg-amber-500/20 text-amber-400'
    return 'bg-red-500/20 text-red-400'
  }

  const getSentimentLabel = (score: number | null) => {
    if (score === null) return 'Not analyzed'
    if (score <= 25) return 'Positive'
    if (score <= 50) return 'Neutral'
    if (score <= 75) return 'Mixed'
    return 'Negative'
  }

  return (
    <Accordion type="multiple" defaultValue={clientDomains} className="space-y-3">
      {clientDomains.map(domain => {
        const meetings = meetingsByClient[domain]
        const avgSentiment = getClientSentiment(meetings)
        const analyzedCount = meetings.filter(m => m.analyzed_at).length
        
        return (
          <AccordionItem 
            key={domain} 
            value={domain}
            className="rounded-2xl border border-dashed border-border/30 bg-card/50 overflow-hidden"
          >
            <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#fbbf24]/20 to-[#fbbf24]/5 flex items-center justify-center text-[#fbbf24] shrink-0">
                  <UserCircle className="w-5 h-5" />
                </div>
                <div className="flex flex-col items-start gap-1">
                  <span className="font-semibold text-base">{domain}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {meetings.length} meeting{meetings.length !== 1 ? 's' : ''}
                    </Badge>
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${getSentimentColor(avgSentiment)}`}
                    >
                      {avgSentiment !== null 
                        ? `${getSentimentLabel(avgSentiment)} (${Math.round(avgSentiment)})`
                        : getSentimentLabel(avgSentiment)
                      }
                    </Badge>
                    {analyzedCount < meetings.length && (
                      <Badge variant="outline" className="text-xs text-muted-foreground">
                        {analyzedCount}/{meetings.length} analyzed
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5">
              <div className="grid gap-3 pt-2">
                {meetings.map((meeting) => (
                  <MeetingCard key={`${domain}-${meeting.id}`} meeting={meeting} />
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}

function StatCard({ 
  icon, 
  label, 
  value, 
  color,
  active,
  onClick
}: { 
  icon: React.ReactNode
  label: string
  value: number
  color: 'slate' | 'blue' | 'purple' | 'cyan' | 'orange'
  active?: boolean
  onClick?: () => void
}) {
  const colorClasses = {
    slate: 'from-slate-500/20 to-slate-500/5 text-slate-400',
    blue: 'from-[#6d8fff]/20 to-[#6d8fff]/5 text-[#6d8fff]',
    purple: 'from-[#a78bfa]/20 to-[#a78bfa]/5 text-[#a78bfa]',
    cyan: 'from-[#22d3ee]/20 to-[#22d3ee]/5 text-[#22d3ee]',
    orange: 'from-[#fbbf24]/20 to-[#fbbf24]/5 text-[#fbbf24]',
  }

  const activeRing = {
    slate: 'ring-slate-500/50',
    blue: 'ring-[#6d8fff]/50',
    purple: 'ring-[#a78bfa]/50',
    cyan: 'ring-[#22d3ee]/50',
    orange: 'ring-[#fbbf24]/50',
  }

  return (
    <div 
      className={`relative p-4 rounded-2xl bg-card border border-dashed border-border/30 overflow-hidden transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]' : ''
      } ${active ? `ring-2 ${activeRing[color]}` : ''}`}
      onClick={onClick}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${colorClasses[color]} opacity-50`} />
      <div className="relative flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center shrink-0`}>
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </div>
    </div>
  )
}

function FilterButton({ 
  children, 
  active, 
  onClick,
  color
}: { 
  children: React.ReactNode
  active: boolean
  onClick: () => void
  color?: 'blue' | 'orange'
}) {
  const activeColors = {
    blue: 'bg-[#6d8fff]/20 text-[#6d8fff]',
    orange: 'bg-[#fbbf24]/20 text-[#fbbf24]',
    default: 'bg-background text-foreground'
  }

  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-200 flex items-center ${
        active 
          ? (color ? activeColors[color] : activeColors.default) + ' shadow-sm'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
      }`}
    >
      {children}
    </button>
  )
}

function EmptyState({ typeFilter, dateFilter }: { typeFilter: MeetingTypeFilter, dateFilter: DateFilter }) {
  const typeLabel = typeFilter === 'all' ? '' : typeFilter
  const dateLabel = dateFilter === '7d' ? 'last 7 days' : dateFilter === '30d' ? 'last 30 days' : dateFilter === '90d' ? 'last 90 days' : ''

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 rounded-2xl bg-card/50 border border-dashed border-border/30">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6d8fff]/20 to-[#a78bfa]/20 flex items-center justify-center text-[#6d8fff] mb-4">
        <Calendar className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No meetings found</h3>
      <p className="text-muted-foreground text-center max-w-sm mb-6">
        {typeLabel || dateLabel ? (
          <>No {typeLabel} meetings {dateLabel ? `in the ${dateLabel}` : ''}. Try adjusting your filters or sync more meetings.</>
        ) : (
          <>Click &quot;Sync Meetings&quot; to import your meetings from Fireflies.ai</>
        )}
      </p>
      <SyncButton />
    </div>
  )
}
