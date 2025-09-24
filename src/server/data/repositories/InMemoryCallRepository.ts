/**
 * In-memory implementation of CallRepository
 * TODO/IMPROVEMENTS: Replace with PrismaCallRepository using Prisma + PostgreSQL
 */

import { Call, CallFilters, CallListResult } from '../../domain/models/Call'
import { CallRepository } from '../../domain/repositories/CallRepository'
import { inMemoryDb } from '../datasources/InMemoryDb'

export class InMemoryCallRepository implements CallRepository {
  async upsertMany(calls: Call[]): Promise<{ inserted: number; updated: number; skipped: number; errors: string[] }> {
    // TODO/IMPROVEMENTS: Add transaction support
    // TODO/IMPROVEMENTS: Add validation for call data
    // TODO/IMPROVEMENTS: Add audit logging
    // TODO/IMPROVEMENTS: Replace with Prisma repository with proper upsert operations
    return inMemoryDb.upsertCallsWithDuplicateDetection(calls)
  }

  async list(filters?: CallFilters): Promise<CallListResult> {
    // TODO/IMPROVEMENTS: Add proper sorting options
    // TODO/IMPROVEMENTS: Add full-text search capabilities
    // TODO/IMPROVEMENTS: Add caching layer

    const allCalls = inMemoryDb.filterCalls(filters || {})
    
    // Apply pagination
    const limit = filters?.limit || 50
    const offset = filters?.offset || 0
    const paginatedCalls = allCalls.slice(offset, offset + limit)
    
    return {
      calls: paginatedCalls,
      total: allCalls.length,
      hasMore: offset + limit < allCalls.length,
    }
  }

  async findById(id: string): Promise<Call | undefined> {
    // TODO/IMPROVEMENTS: Add caching layer
    // TODO/IMPROVEMENTS: Add soft delete support
    return inMemoryDb.getCallById(id)
  }

  async deleteById(id: string): Promise<boolean> {
    // TODO/IMPROVEMENTS: Add soft delete instead of hard delete
    // TODO/IMPROVEMENTS: Add audit logging for deletions
    return inMemoryDb.deleteCallById(id)
  }
}
