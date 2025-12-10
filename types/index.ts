// Issue types for classification
export type IssueType = 
  | 'UX issue'
  | 'Missing feature'
  | 'Unclear expectations'
  | 'Misalignment'
  | 'Process issue'
  | 'Data issue'
  | 'Roadblocks / blockers'

// Disapproval quote with soft signal marker
export interface DisapprovalQuote {
  quote: string
  isSoftSignal: boolean
}

// Classified issue from meeting
export interface ClassifiedIssue {
  type: IssueType
  description: string
}

// Full meeting analysis structure
export interface MeetingAnalysis {
  sentiment: {
    score: number // 1-100 (1 = extremely positive, 100 = extremely negative)
    justification: string
  }
  approvalQuotes: string[]
  disapprovalQuotes: DisapprovalQuote[]
  issues: ClassifiedIssue[]
  riskAssessment: {
    score: number // 1-5 (1 = no risk, 5 = high risk)
    explanation: string
  }
  nextSteps: string[]
}

export interface Meeting {
  id: string
  user_id: string
  external_meeting_id: string
  title: string | null
  started_at: string | null
  ended_at: string | null
  duration_minutes: number | null
  participants: string[] | null
  meeting_type: 'internal' | 'client' | null
  raw_metadata: any
  sentiment_label: string | null
  sentiment_score: number | null
  sentiment_explanation: string | null
  analyzed_at: string | null
  created_at: string
  // New analysis fields
  analysis_data: MeetingAnalysis | null
  risk_score: number | null
}

export interface Profile {
  id: string
  fireflies_api_key: string | null
  created_at: string
  updated_at: string
}

