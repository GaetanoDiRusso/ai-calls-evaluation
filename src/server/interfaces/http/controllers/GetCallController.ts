/**
 * Get Call Controller
 * Handles HTTP requests for retrieving a single call
 */

import { NextRequest, NextResponse } from 'next/server'
import { GetCallUseCase, GetCallRequest } from '@/server/application/usecases/GetCallUseCase'

export class GetCallController {
  constructor(private getCallUseCase: GetCallUseCase) {}

  async handle(request: NextRequest, callId: string): Promise<NextResponse> {
    try {
      // Validate callId
      if (!callId) {
        return NextResponse.json(
          { success: false, error: 'Call ID is required' },
          { status: 400 }
        )
      }

      // Create use case request
      const useCaseRequest: GetCallRequest = {
        callId
      }

      // Execute use case
      const result = await this.getCallUseCase.execute(useCaseRequest)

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
      console.error('Error in GetCallController:', error)
      return NextResponse.json(
        { success: false, error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}
