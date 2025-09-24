/**
 * Mappers for converting between domain and persistence models
 * TODO/IMPROVEMENTS: Add proper validation and error handling
 * TODO/IMPROVEMENTS: Add support for different persistence formats
 */

import { Call } from '../../domain/models/Call'

// Persistence DTOs (Data Transfer Objects)
export interface CallPersistenceDto {
  id: string
  call_id: string
  agent: string
  type: string
  environment?: string
  call_start_time: string // ISO string
  duration_sec: number
  audio_url?: string
  outcome?: 'success' | 'failure' | 'abandoned'
  qa_score_human?: number
  qa_notes_human?: string
  qa_score_llm?: number
  qa_notes_llm?: string
  evaluation_date?: string // ISO string
  summary_text?: string
  transcript_text?: string
  metadata?: string // JSON string
  created_at?: string
  updated_at?: string
}

// CSV Row interface for parsing
export interface CsvRow {
  [key: string]: string | undefined
}

// Parse result with warnings
export interface ParseResult {
  call: Call
  warnings: string[]
}

export class CallMappers {
  /**
   * Convert domain model to persistence DTO
   */
  static toPersistence(domain: Call): CallPersistenceDto {
    return {
      id: domain.id,
      call_id: domain.callId,
      agent: domain.agent,
      type: domain.type,
      environment: domain.environment,
      call_start_time: domain.callStartTime.toISOString(),
      duration_sec: domain.durationSec,
      audio_url: domain.audioUrl,
      outcome: domain.outcome,
      qa_score_human: domain.qaScoreHuman,
      qa_notes_human: domain.qaNotesHuman,
      qa_score_llm: domain.qaScoreLlm,
      qa_notes_llm: domain.qaNotesLlm,
      evaluation_date: domain.evaluationDate?.toISOString(),
      summary_text: domain.summaryText,
      transcript_text: domain.transcriptText,
      metadata: domain.metadata ? JSON.stringify(domain.metadata) : undefined,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  }

  /**
   * Convert persistence DTO to domain model
   */
  static toDomain(persistence: CallPersistenceDto): Call {
    return {
      id: persistence.id,
      callId: persistence.call_id,
      agent: persistence.agent,
      type: persistence.type,
      environment: persistence.environment,
      callStartTime: new Date(persistence.call_start_time),
      durationSec: persistence.duration_sec,
      audioUrl: persistence.audio_url,
      outcome: persistence.outcome,
      qaScoreHuman: persistence.qa_score_human,
      qaNotesHuman: persistence.qa_notes_human,
      qaScoreLlm: persistence.qa_score_llm,
      qaNotesLlm: persistence.qa_notes_llm,
      evaluationDate: persistence.evaluation_date ? new Date(persistence.evaluation_date) : undefined,
      summaryText: persistence.summary_text,
      transcriptText: persistence.transcript_text,
      metadata: persistence.metadata ? JSON.parse(persistence.metadata) : undefined,
    }
  }

  /**
   * Convert array of persistence DTOs to domain models
   */
  static toDomainArray(persistenceArray: CallPersistenceDto[]): Call[] {
    return persistenceArray.map(dto => this.toDomain(dto))
  }

  /**
   * Convert array of domain models to persistence DTOs
   */
  static toPersistenceArray(domainArray: Call[]): CallPersistenceDto[] {
    return domainArray.map(domain => this.toPersistence(domain))
  }

  /**
   * Map CSV row to domain model with tolerant column aliases
   * TODO/IMPROVEMENTS: Add zod schema validation for CSV rows
   * TODO/IMPROVEMENTS: Add more sophisticated date parsing with multiple formats
   * TODO/IMPROVEMENTS: Add data quality scoring and validation
   */
  static csvRowToDomain(row: CsvRow, rowIndex: number): ParseResult {
    const warnings: string[] = []
    const metadata: Record<string, any> = { _parseWarnings: [] }

    // Helper function to get value with case-insensitive key matching
    const getValue = (aliases: string[]): string | undefined => {
      for (const alias of aliases) {
        const key = Object.keys(row).find(k => 
          k.toLowerCase().trim() === alias.toLowerCase().trim()
        )
        if (key && row[key]) {
          return row[key]!.trim()
        }
      }
      return undefined
    }

    // Get callId (required)
    const callId = getValue(['call_id', 'id', 'callId'])
    if (!callId) {
      throw new Error(`Row ${rowIndex + 1}: Missing required field 'call_id' or 'id'`)
    }

    // Get agent
    const agent = getValue(['assistant', 'agent', 'Agent', 'Assistant']) || 'Unknown'

    // Get type
    const typeValue = getValue(['type', 'Type', 'call_type', 'direction'])
    const type = typeValue || 'unknown'

    // Get environment
    const envValue = getValue(['environment', 'Environment', 'env', 'Env'])
    const environment = envValue?.toLowerCase() === 'dev' ? 'dev' : 'prod'

    // Get call start time
    const timeValue = getValue(['call_start_time', 'timestamp', 'Timestamp', 'start_time', 'date'])
    let callStartTime: Date
    if (timeValue) {
      try {
        // Try ISO format first, then fallback to other common formats
        callStartTime = new Date(timeValue)
        if (isNaN(callStartTime.getTime())) {
          // Try parsing as timestamp
          const timestamp = parseInt(timeValue, 10)
          if (!isNaN(timestamp)) {
            callStartTime = new Date(timestamp)
          } else {
            throw new Error('Invalid date format')
          }
        }
      } catch (error) {
        callStartTime = new Date()
        warnings.push(`Invalid date format for call_start_time: ${timeValue}`)
        metadata._parseWarnings.push(`Invalid date format: ${timeValue}`)
      }
    } else {
      callStartTime = new Date()
      warnings.push('Missing call_start_time, using current date')
    }

    // Get duration
    const durationValue = getValue(['duration', 'duration_sec', 'Duration', 'length', 'Length'])
    let durationSec = 0
    if (durationValue) {
      const parsed = Number(durationValue)
      if (!isNaN(parsed) && parsed >= 0) {
        durationSec = parsed
      } else {
        warnings.push(`Invalid duration: ${durationValue}`)
        metadata._parseWarnings.push(`Invalid duration: ${durationValue}`)
      }
    }

    // Get audio URL
    const audioUrl = getValue(['audio_url', 'recording_url', 'Audio URL', 'Recording URL', 'audioUrl'])

    // Get ended_reason for outcome mapping
    const endedReasonValue = getValue(['ended_reason', 'Ended Reason', 'call_ended_reason'])
    let outcome: 'success' | 'failure' | 'abandoned' | undefined = undefined
    
    if (endedReasonValue) {
      const reason = endedReasonValue.toLowerCase()
      if (reason.includes('customer-ended') || reason.includes('completed')) {
        outcome = 'success'
      } else if (reason.includes('assistant-ended') || reason.includes('timeout') || reason.includes('silence')) {
        outcome = 'failure'
      } else if (reason.includes('abandoned') || reason.includes('dropped')) {
        outcome = 'abandoned'
      }
    }

    // Get outcome from explicit outcome field if available
    const outcomeValue = getValue(['outcome', 'Outcome', 'status', 'Status', 'result'])
    if (outcomeValue && ['success', 'failure', 'abandoned'].includes(outcomeValue.toLowerCase())) {
      outcome = outcomeValue.toLowerCase() as 'success' | 'failure' | 'abandoned'
    }

    // Get summary text
    const summaryText = getValue([
      'summary', 'call_summary', 'llm_summary', 'ai_summary', 
      'Summary', 'Call Summary', 'LLM Summary', 'AI Summary',
      'transcript', 'Transcript', 'call_transcript'
    ])

    // Get core call data fields
    const endedReason = getValue(['ended_reason', 'Ended Reason', 'call_ended_reason'])
    const customerPhone = getValue(['customer_phone_number', 'Customer Phone Number', 'phone', 'Phone'])
    const customerName = getValue(['customer_name', 'Customer Name', 'name', 'Name'])
    const insurance = getValue(['insurance', 'Insurance'])
    const dob = getValue(['dob', 'DOB', 'date_of_birth', 'Date of Birth'])
    const callReason = getValue(['call_reason', 'Call Reason', 'reason', 'Reason'])
    
    
    // Get call ended time
    const callEndedTimeValue = getValue(['call_ended_time', 'Call Ended Time', 'ended_time', 'Ended Time'])
    let callEndedTime: Date | undefined = undefined
    if (callEndedTimeValue) {
      try {
        callEndedTime = new Date(callEndedTimeValue)
        if (isNaN(callEndedTime.getTime())) {
          callEndedTime = undefined
          warnings.push(`Invalid date format for call_ended_time: ${callEndedTimeValue}`)
        }
      } catch (error) {
        warnings.push(`Invalid date format for call_ended_time: ${callEndedTimeValue}`)
      }
    }

    // QA and LLM data will be added manually through the app interface
    // Skip processing QA/LLM columns from CSV
    const qaScoreHuman = undefined
    const qaNotesHuman = undefined
    const qaScoreLlm = undefined
    const qaNotesLlm = undefined

    // Pack remaining columns into metadata
    // Only process the specific columns requested by the user
    const knownColumns = new Set([
      'call_id', 'id', 'callId',
      'type', 'Type', 'call_type', 'direction',
      'ended_reason', 'Ended Reason', 'call_ended_reason',
      'assistant', 'agent', 'Agent', 'Assistant',
      'customer_phone_number', 'Customer Phone Number', 'phone', 'Phone',
      'customer_name', 'Customer Name', 'name', 'Name',
      'insurance', 'Insurance',
      'dob', 'DOB', 'date_of_birth', 'Date of Birth',
      'call_reason', 'Call Reason', 'reason', 'Reason',
      'call_start_time', 'timestamp', 'Timestamp', 'start_time', 'date',
      'duration', 'duration_sec', 'Duration', 'length', 'Length',
      'call_ended_time', 'Call Ended Time', 'ended_time', 'Ended Time',
      'summary', 'call_summary', 'llm_summary', 'ai_summary', 'Summary', 'Call Summary', 'LLM Summary', 'AI Summary', 'transcript', 'Transcript', 'call_transcript',
      'recording_url', 'Recording URL', 'audio_url', 'Audio URL', 'audioUrl'
    ])

    for (const [key, value] of Object.entries(row)) {
      if (value && !knownColumns.has(key)) {
        metadata[key] = value
      }
    }

    // Add parse warnings to metadata
    if (warnings.length > 0) {
      metadata._parseWarnings = warnings
    }

    const call: Call = {
      id: `call-${Date.now()}-${rowIndex}`,
      callId,
      agent,
      type,
      environment,
      callStartTime,
      durationSec,
      audioUrl,
      outcome,
      qaScoreHuman,
      qaNotesHuman,
      qaScoreLlm,
      qaNotesLlm,
      summaryText,
      transcriptText: undefined, // Placeholder for future full transcript
      // Core call data fields
      endedReason,
      customerPhone,
      customerName,
      insurance,
      dob,
      callReason,
      callEndedTime,
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
    }

    return { call, warnings }
  }

  /**
   * Parse multiple CSV rows to domain models
   */
  static csvRowsToDomain(rows: CsvRow[]): { calls: Call[]; errors: string[]; warnings: string[] } {
    const calls: Call[] = []
    const errors: string[] = []
    const allWarnings: string[] = []

    for (let i = 0; i < rows.length; i++) {
      try {
        const result = this.csvRowToDomain(rows[i], i)
        calls.push(result.call)
        allWarnings.push(...result.warnings)
      } catch (error) {
        errors.push(`Row ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    }

    return { calls, errors, warnings: allWarnings }
  }
}
