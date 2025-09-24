/**
 * Calls Service Implementation
 * Handles all API calls related to calls
 */

import { fetcher } from '@/lib/fetcher'
import { ICallsService, CallsListResponse, CallResponse, UpdateCallRequest, LlmEvaluationResponse } from './interfaces/ICallsService'
import { Call, CallFilters } from '@/server/domain/models/Call'

export class CallsService implements ICallsService {
  private baseUrl = '/api/calls'

  async getCalls(filters?: CallFilters): Promise<CallsListResponse> {
    try {
      // Build query string from filters
      const queryParams = new URLSearchParams()
      if (filters?.agent) queryParams.append('agent', filters.agent)
      if (filters?.type) queryParams.append('type', filters.type)
      if (filters?.environment) queryParams.append('environment', filters.environment)
      if (filters?.outcome) queryParams.append('outcome', filters.outcome)
      if (filters?.evaluationStatus) queryParams.append('evaluationStatus', filters.evaluationStatus)
      if (filters?.dateFrom) queryParams.append('dateFrom', filters.dateFrom.toISOString())
      if (filters?.dateTo) queryParams.append('dateTo', filters.dateTo.toISOString())
      if (filters?.limit) queryParams.append('limit', filters.limit.toString())
      if (filters?.offset) queryParams.append('offset', filters.offset.toString())

      const url = queryParams.toString() ? `${this.baseUrl}?${queryParams.toString()}` : this.baseUrl
      
      const response = await fetcher<{ data: { calls: Call[]; total: number; hasMore: boolean } }>(url)
      
      return {
        success: response.success,
        data: response.data?.data,
        error: response.error
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch calls'
      }
    }
  }

  async getCallById(callId: string): Promise<CallResponse> {
    try {
      const response = await fetcher<{ data: { call: Call } }>(`${this.baseUrl}/${callId}`)
      
      return {
        success: response.success,
        data: response.data?.data,
        error: response.error
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch call'
      }
    }
  }

  async updateCall(callId: string, updates: UpdateCallRequest): Promise<CallResponse> {
    try {
      const response = await fetcher<{ data: { call: Call } }>(`${this.baseUrl}/${callId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
      })
      
      return {
        success: response.success,
        data: response.data?.data,
        error: response.error
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update call'
      }
    }
  }

  async deleteCall(callId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetcher<{ data: { message: string } }>(`${this.baseUrl}/${callId}`, {
        method: 'DELETE'
      })
      
      return {
        success: response.success,
        error: response.error
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete call'
      }
    }
  }

  async evaluateWithLlm(callId: string): Promise<LlmEvaluationResponse> {
    try {
      const response = await fetcher<{ data: { qaScoreLlm: number; qaNotesLlm: string } }>(`${this.baseUrl}/${callId}/llm-evaluate`, {
        method: 'POST'
      })
      
      return {
        success: response.success,
        data: response.data?.data,
        error: response.error
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to evaluate with LLM'
      }
    }
  }
}
