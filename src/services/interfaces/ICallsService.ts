/**
 * Interface for Calls Service
 * Defines the contract for call-related operations
 */

import { Call, CallFilters } from '@/server/domain/models/Call'

export interface CallsListResponse {
  success: boolean
  data?: {
    calls: Call[]
    total: number
    hasMore: boolean
  }
  error?: string
}

export interface CallResponse {
  success: boolean
  data?: {
    call: Call
  }
  error?: string
}

export interface UpdateCallRequest {
  qaScoreHuman?: number
  qaNotesHuman?: string
  qaScoreLlm?: number
  qaNotesLlm?: string
}

export interface LlmEvaluationResponse {
  success: boolean
  data?: {
    qaScoreLlm: number
    qaNotesLlm: string
  }
  error?: string
}

export interface ICallsService {
  /**
   * Get all calls with optional filtering
   */
  getCalls(filters?: CallFilters): Promise<CallsListResponse>

  /**
   * Get a single call by ID
   */
  getCallById(callId: string): Promise<CallResponse>

  /**
   * Update a call's evaluation data
   */
  updateCall(callId: string, updates: UpdateCallRequest): Promise<CallResponse>

  /**
   * Delete a call
   */
  deleteCall(callId: string): Promise<{ success: boolean; error?: string }>

  /**
   * Evaluate a call with LLM
   */
  evaluateWithLlm(callId: string): Promise<LlmEvaluationResponse>
}
