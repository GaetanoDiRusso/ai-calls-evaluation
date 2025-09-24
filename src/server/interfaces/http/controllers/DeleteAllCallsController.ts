/**
 * HTTP controller for deleting all calls functionality
 * Maps HTTP requests to use cases
 */

import { NextRequest, NextResponse } from 'next/server'
import { DeleteAllCallsUseCase } from '../../../application/usecases/DeleteAllCallsUseCase'
import { DomainError } from '../../../domain/errors/DomainError'

export class DeleteAllCallsController {
  constructor(private readonly deleteAllCallsUseCase: DeleteAllCallsUseCase) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  async handle(_request: NextRequest): Promise<NextResponse> {
    try {
      // TODO/IMPROVEMENTS: Add authentication and authorization checks
      // TODO/IMPROVEMENTS: Add audit logging for delete operations
      // TODO/IMPROVEMENTS: Add rate limiting to prevent abuse

      const result = await this.deleteAllCallsUseCase.execute()

      return NextResponse.json({
        success: result.success,
        data: result.data,
      })
    } catch (error) {
      console.error('Delete all calls error:', error)

      if (error instanceof DomainError) {
        return NextResponse.json(
          { 
            error: error.message,
            code: error.code,
            details: error.details,
          },
          { status: error.statusCode }
        )
      }

      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}
