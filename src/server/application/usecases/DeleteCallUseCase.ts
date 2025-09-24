/**
 * Delete Call Use Case
 * Handles the business logic for deleting a call
 */

import { CallRepository } from '@/server/domain/repositories/CallRepository'

export interface DeleteCallRequest {
  callId: string
}

export interface DeleteCallResponse {
  success: boolean
  error?: string
}

export class DeleteCallUseCase {
  constructor(private callRepository: CallRepository) {}

  async execute(request: DeleteCallRequest): Promise<DeleteCallResponse> {
    try {
      // Validate input
      if (!request.callId) {
        return {
          success: false,
          error: 'Call ID is required'
        }
      }

      // Check if call exists
      const existingCall = await this.callRepository.findById(request.callId)
      if (!existingCall) {
        return {
          success: false,
          error: 'Call not found'
        }
      }

      // Delete the call
      const deleted = await this.callRepository.delete(request.callId)

      if (!deleted) {
        return {
          success: false,
          error: 'Failed to delete call'
        }
      }

      return {
        success: true
      }
    } catch (error) {
      console.error('Error deleting call:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete call'
      }
    }
  }
}
