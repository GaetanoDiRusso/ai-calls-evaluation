/**
 * Get Call Use Case
 * Handles the business logic for retrieving a single call
 */

import { CallRepository } from '@/server/domain/repositories/CallRepository'
import { Call } from '@/server/domain/models/Call'

export interface GetCallRequest {
  callId: string
}

export interface GetCallResponse {
  success: boolean
  call?: Call
  error?: string
}

export class GetCallUseCase {
  constructor(private callRepository: CallRepository) {}

  async execute(request: GetCallRequest): Promise<GetCallResponse> {
    try {
      // Validate input
      if (!request.callId) {
        return {
          success: false,
          error: 'Call ID is required'
        }
      }

      // Get call from repository
      const call = await this.callRepository.findById(request.callId)

      if (!call) {
        return {
          success: false,
          error: 'Call not found'
        }
      }

      return {
        success: true,
        call
      }
    } catch (error) {
      console.error('Error getting call:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get call'
      }
    }
  }
}
