/**
 * In-memory database for MVP
 * TODO/IMPROVEMENTS: Replace with Prisma + PostgreSQL/Supabase
 */

import { Call } from '../../domain/models/Call'

class InMemoryDb {
  private calls: Map<string, Call> = new Map()
  private callIdIndex: Map<string, string> = new Map() // callId -> id mapping

  // Call operations
  upsertCall(call: Call): { inserted: boolean; updated: boolean } {
    const existingById = this.calls.has(call.id)
    const existingByCallId = this.callIdIndex.get(call.callId)
    
    if (existingByCallId && existingByCallId !== call.id) {
      // Update existing call with same callId but different id
      this.calls.delete(existingByCallId)
      this.callIdIndex.delete(call.callId)
    }

    this.calls.set(call.id, call)
    this.callIdIndex.set(call.callId, call.id)

    return {
      inserted: !existingById,
      updated: existingById || !!existingByCallId,
    }
  }

  upsertCalls(calls: Call[]): { inserted: number; updated: number } {
    let inserted = 0
    let updated = 0

    for (const call of calls) {
      const result = this.upsertCall(call)
      if (result.inserted) inserted++
      if (result.updated) updated++
    }

    return { inserted, updated }
  }

  upsertCallsWithChangeDetection(calls: Call[]): { inserted: number; updated: number; skipped: number } {
    let inserted = 0
    let updated = 0
    let skipped = 0

    for (const call of calls) {
      const existingCall = this.getCallByCallId(call.callId)
      
      if (existingCall) {
        // Check if there are actual changes
        const hasChanges = this.hasCallChanges(existingCall, call)
        if (hasChanges) {
          this.upsertCall(call)
          updated++
        } else {
          skipped++
        }
      } else {
        this.upsertCall(call)
        inserted++
      }
    }

    return { inserted, updated, skipped }
  }

  upsertCallsWithDuplicateDetection(calls: Call[]): { inserted: number; updated: number; skipped: number; errors: string[] } {
    let inserted = 0
    let updated = 0
    let skipped = 0
    const errors: string[] = []

    for (const call of calls) {
      const existingCall = this.getCallByCallId(call.callId)
      
      if (existingCall) {
        // Check if the existing call has been reviewed by QA or LLM
        const hasQaReview = existingCall.qaScoreHuman !== undefined || existingCall.qaNotesHuman !== undefined
        const hasLlmReview = existingCall.qaScoreLlm !== undefined || existingCall.qaNotesLlm !== undefined
        
        if (hasQaReview || hasLlmReview) {
          // Record has been reviewed, add to errors instead of updating
          errors.push(`Call ${call.callId} already exists and has been reviewed by QA or LLM. Skipping to avoid overwriting review data.`)
          skipped++
        } else {
          // Record exists but hasn't been reviewed, safe to update
          this.upsertCall(call)
          updated++
        }
      } else {
        // New record, safe to insert
        this.upsertCall(call)
        inserted++
      }
    }

    return { inserted, updated, skipped, errors }
  }

  private hasCallChanges(existing: Call, incoming: Call): boolean {
    // Compare key fields to determine if there are meaningful changes
    const fieldsToCompare: (keyof Call)[] = [
      'agent', 'type', 'environment', 'callStartTime', 'durationSec', 
      'audioUrl', 'outcome', 'qaScoreHuman', 'qaNotesHuman', 
      'qaScoreLlm', 'qaNotesLlm', 'summaryText', 'transcriptText'
    ]

    for (const field of fieldsToCompare) {
      if (existing[field] !== incoming[field]) {
        return true
      }
    }

    // Compare metadata (shallow comparison for now)
    if (JSON.stringify(existing.metadata) !== JSON.stringify(incoming.metadata)) {
      return true
    }

    return false
  }

  getCallById(id: string): Call | undefined {
    return this.calls.get(id)
  }

  getCallByCallId(callId: string): Call | undefined {
    const id = this.callIdIndex.get(callId)
    return id ? this.calls.get(id) : undefined
  }

  getAllCalls(): Call[] {
    return Array.from(this.calls.values())
  }

  deleteCallById(id: string): boolean {
    const call = this.calls.get(id)
    if (call) {
      this.calls.delete(id)
      this.callIdIndex.delete(call.callId)
      return true
    }
    return false
  }

  // Filtering and pagination
  filterCalls(filters: {
    agent?: string
    type?: string
    environment?: string
    outcome?: 'success' | 'failure' | 'abandoned'
    dateFrom?: Date
    dateTo?: Date
  }): Call[] {
    return this.getAllCalls().filter(call => {
      if (filters.agent && call.agent !== filters.agent) return false
      if (filters.type && call.type !== filters.type) return false
      if (filters.environment && call.environment !== filters.environment) return false
      if (filters.outcome && call.outcome !== filters.outcome) return false
      if (filters.dateFrom && call.callStartTime < filters.dateFrom) return false
      if (filters.dateTo && call.callStartTime > filters.dateTo) return false
      return true
    })
  }

  // Clear all data (for testing)
  clear(): void {
    this.calls.clear()
    this.callIdIndex.clear()
  }
}

// Singleton instance
export const inMemoryDb = new InMemoryDb()
