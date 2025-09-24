/**
 * Delete Call Controller
 * Handles HTTP requests for deleting a call
 */

import { NextRequest, NextResponse } from 'next/server'
import { DeleteCallUseCase, DeleteCallRequest } from '@/server/application/usecases/DeleteCallUseCase'

export class DeleteCallController {
  constructor(private deleteCallUseCase: DeleteCallUseCase) {}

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
      const useCaseRequest: DeleteCallRequest = {
        callId
      }

      // Execute use case
      const result = await this.deleteCallUseCase.execute(useCaseRequest)

      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: result.error === 'Call not found' ? 404 : 400 }
        )
      }

      return NextResponse.json({
        success: true,
        data: { message: 'Call deleted successfully' }
      })
    } catch (error) {
      console.error('Error in DeleteCallController:', error)
      return NextResponse.json(
        { success: false, error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}
