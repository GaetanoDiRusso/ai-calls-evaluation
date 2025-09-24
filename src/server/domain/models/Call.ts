/**
 * Domain model for Call entity
 * Represents a call in the business domain
 */

export interface Call {
  id: string
  callId: string
  agent: string
  type: string
  environment?: string
  callStartTime: Date
  durationSec: number
  audioUrl?: string
  outcome?: 'success' | 'failure' | 'abandoned'
  qaScoreHuman?: number // 0-10 scale
  qaNotesHuman?: string
  qaScoreLlm?: number // 0-1 scale
  qaNotesLlm?: string
  evaluationDate?: Date // when the call was evaluated by human
  summaryText?: string // system-generated transcript/summary to be reviewed by QA and/or LLM
  transcriptText?: string // optional placeholder for future full transcript
  // Core call data fields
  endedReason?: string
  customerPhone?: string
  customerName?: string
  insurance?: string
  dob?: string
  callReason?: string
  callEndedTime?: Date
  metadata?: Record<string, any>
}

export interface CallFilters {
  agent?: string
  type?: string
  environment?: string
  outcome?: 'success' | 'failure' | 'abandoned'
  evaluationStatus?: 'evaluated' | 'not-evaluated'
  dateFrom?: Date
  dateTo?: Date
  limit?: number
  offset?: number
}

export interface CallListResult {
  calls: Call[]
  total: number
  hasMore: boolean
}
