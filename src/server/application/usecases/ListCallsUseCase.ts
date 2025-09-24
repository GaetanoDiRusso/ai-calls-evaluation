/**
 * Use case for listing calls
 * Contains pure business logic
 */

import { CallFilters, CallListResult } from '../../domain/models/Call'
import { CallRepository } from '../../domain/repositories/CallRepository'
import { ValidationError } from '../../domain/errors/DomainError'

export interface ListCallsRequest {
  filters?: CallFilters
}

export interface ListCallsResponse {
  success: boolean
  data: CallListResult
}

export class ListCallsUseCase {
  constructor(private readonly callRepository: CallRepository) {}

  async execute(request: ListCallsRequest): Promise<ListCallsResponse> {
    try {
      // TODO/IMPROVEMENTS: Add input validation with zod schema
      // TODO/IMPROVEMENTS: Add authorization checks (user can only see their calls)
      // TODO/IMPROVEMENTS: Add caching layer for frequently accessed data

      const result = await this.callRepository.list(request.filters)

      return {
        success: true,
        data: result,
      }
    } catch (error) {
      throw new ValidationError(
        `Failed to list calls: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }
}
