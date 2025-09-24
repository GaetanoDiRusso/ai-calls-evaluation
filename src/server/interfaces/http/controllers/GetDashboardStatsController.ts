/**
 * HTTP controller for getting dashboard statistics
 * Maps HTTP requests to use cases
 */

import { NextRequest, NextResponse } from 'next/server'
import { GetDashboardStatsUseCase } from '../../../application/usecases/GetDashboardStatsUseCase'
import { DomainError } from '../../../domain/errors/DomainError'

export class GetDashboardStatsController {
  constructor(private readonly getDashboardStatsUseCase: GetDashboardStatsUseCase) {}

  async handle(request: NextRequest): Promise<NextResponse> {
    try {
      // TODO/IMPROVEMENTS: Add authentication and authorization checks
      // TODO/IMPROVEMENTS: Add caching headers
      // TODO/IMPROVEMENTS: Add rate limiting

      const { searchParams } = new URL(request.url)
      const timePeriod = searchParams.get('timePeriod') as '30days' | '3months' | '6months' | '1year' | null

      const result = await this.getDashboardStatsUseCase.execute({ 
        timePeriod: timePeriod || '30days' 
      })

      return NextResponse.json({
        success: result.success,
        data: result.data,
      })
    } catch (error) {
      console.error('Get dashboard stats error:', error)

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
