/**
 * Update Call Evaluation Use Case
 * Handles the business logic for updating call evaluations
 */

import { CallRepository } from '@/server/domain/repositories/CallRepository'
import { Call } from '@/server/domain/models/Call'
import { DomainError } from '@/server/domain/errors/DomainError'

export interface UpdateCallEvaluationRequest {
  callId: string
  qaScoreHuman?: number
  qaNotesHuman?: string
}

export interface UpdateCallEvaluationResponse {
  success: boolean
  call?: Call
  error?: string
}

export class UpdateCallEvaluationUseCase {
  constructor(private callRepository: CallRepository) {}

  async execute(request: UpdateCallEvaluationRequest): Promise<UpdateCallEvaluationResponse> {
    try {
      // Validate input
      if (request.qaScoreHuman !== undefined && (request.qaScoreHuman < 0 || request.qaScoreHuman > 10)) {
        return {
          success: false,
          error: 'Human score must be between 0 and 10'
        }
      }

      // Get existing call
      const existingCall = await this.callRepository.findById(request.callId)
      if (!existingCall) {
        return {
          success: false,
          error: 'Call not found'
        }
      }

      // Create updated call with evaluation data
      const updatedCall: Call = {
        ...existingCall,
        qaScoreHuman: request.qaScoreHuman,
        qaNotesHuman: request.qaNotesHuman,
        evaluationDate: new Date()
      }

      // Save the updated call
      const savedCall = await this.callRepository.save(updatedCall)

      return {
        success: true,
        call: savedCall
      }
    } catch (error) {
      console.error('Error updating call evaluation:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update call evaluation'
      }
    }
  }
}
