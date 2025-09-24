/**
 * HTTP controller for listing calls functionality
 * Maps HTTP requests to use cases
 */

import { NextRequest, NextResponse } from 'next/server'
import { ListCallsUseCase, ListCallsRequest } from '../../../application/usecases/ListCallsUseCase'
import { CallFilters } from '../../../domain/models/Call'
import { DomainError } from '../../../domain/errors/DomainError'

export class ListCallsController {
  constructor(private readonly listCallsUseCase: ListCallsUseCase) {}

  async handleGet(request: NextRequest): Promise<NextResponse> {
    try {
      // TODO/IMPROVEMENTS: Add zod schema validation for query parameters
      // TODO/IMPROVEMENTS: Add server-to-server OAuth and authZ
      // TODO/IMPROVEMENTS: Add caching headers and ETag support
      // TODO/IMPROVEMENTS: Add proper error logging and monitoring

      const searchParams = request.nextUrl.searchParams
      
      // Parse query parameters
      const filters: CallFilters = {}
      
      if (searchParams.get('agent')) {
        filters.agent = searchParams.get('agent')!
      }
      
      if (searchParams.get('type')) {
        const type = searchParams.get('type')
        if (type) {
          filters.type = type
        }
      }
      
      if (searchParams.get('environment')) {
        filters.environment = searchParams.get('environment')!
      }
      
      if (searchParams.get('outcome')) {
        const outcome = searchParams.get('outcome') as 'success' | 'failure' | 'abandoned'
        if (outcome === 'success' || outcome === 'failure' || outcome === 'abandoned') {
          filters.outcome = outcome
        }
      }
      
      if (searchParams.get('dateFrom')) {
        filters.dateFrom = new Date(searchParams.get('dateFrom')!)
      }
      
      if (searchParams.get('dateTo')) {
        filters.dateTo = new Date(searchParams.get('dateTo')!)
      }
      
      if (searchParams.get('limit')) {
        filters.limit = parseInt(searchParams.get('limit')!, 10)
      }
      
      if (searchParams.get('offset')) {
        filters.offset = parseInt(searchParams.get('offset')!, 10)
      }

      const listRequest: ListCallsRequest = { filters }

      const result = await this.listCallsUseCase.execute(listRequest)

      return NextResponse.json({
        success: result.success,
        data: result.data,
      })
    } catch (error) {
      console.error('List calls error:', error)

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
