/**
 * Use case for deleting all calls
 * Contains pure business logic
 */

import { CallRepository } from '../../domain/repositories/CallRepository'
import { ValidationError } from '../../domain/errors/DomainError'

export interface DeleteAllCallsResponse {
  success: boolean
  data: {
    deletedCount: number
    message: string
  }
}

export class DeleteAllCallsUseCase {
  constructor(private readonly callRepository: CallRepository) {}

  async execute(): Promise<DeleteAllCallsResponse> {
    try {
      // TODO/IMPROVEMENTS: Add confirmation token validation
      // TODO/IMPROVEMENTS: Add backup creation before deletion
      // TODO/IMPROVEMENTS: Add soft delete option

      const result = await this.callRepository.deleteAll()

      return {
        success: true,
        data: {
          deletedCount: result.deletedCount,
          message: `Successfully deleted ${result.deletedCount} calls`
        }
      }
    } catch (error) {
      throw new ValidationError(
        `Failed to delete all calls: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }
}
