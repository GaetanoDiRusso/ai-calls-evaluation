/**
 * Update Call Controller
 * Handles HTTP requests for updating call evaluations
 */

import { NextRequest, NextResponse } from 'next/server'
import { UpdateCallEvaluationUseCase, UpdateCallEvaluationRequest } from '@/server/application/usecases/UpdateCallEvaluationUseCase'

export class UpdateCallController {
  constructor(private updateCallEvaluationUseCase: UpdateCallEvaluationUseCase) {}

  async handle(request: NextRequest, callId: string): Promise<NextResponse> {
    try {
      // Parse request body
      const body = await request.json()
      
      // Validate callId
      if (!callId) {
        return NextResponse.json(
          { success: false, error: 'Call ID is required' },
          { status: 400 }
        )
      }

      // Create use case request
      const useCaseRequest: UpdateCallEvaluationRequest = {
        callId,
        qaScoreHuman: body.qaScoreHuman,
        qaNotesHuman: body.qaNotesHuman
      }

      // Execute use case
      const result = await this.updateCallEvaluationUseCase.execute(useCaseRequest)

      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: result.error === 'Call not found' ? 404 : 400 }
        )
      }

      return NextResponse.json({
        success: true,
        data: { call: result.call }
      })
    } catch (error) {
      console.error('Error in UpdateCallController:', error)
      return NextResponse.json(
        { success: false, error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}
