import { CallRepository } from '@/server/domain/repositories/CallRepository'
import { Call, CallFilters, CallListResult } from '@/server/domain/models/Call'
import { jsonFileDb } from '../datasources/JsonFileDb'

export class JsonFileCallRepository implements CallRepository {
  async upsertMany(calls: Call[]): Promise<{ inserted: number; updated: number; skipped: number; errors: string[] }> {
    return await jsonFileDb.upsertCallsWithDuplicateDetection(calls)
  }

  async findById(id: string): Promise<Call | undefined> {
    return await jsonFileDb.getCallById(id)
  }

  async list(filters?: CallFilters): Promise<CallListResult> {
    const allCalls = await jsonFileDb.getAllCalls()
    
    let filteredCalls = allCalls

    if (filters) {
      // Apply client-side filtering since the database filter is more limited
      filteredCalls = allCalls.filter(call => {
        if (filters.agent && !call.agent.toLowerCase().includes(filters.agent.toLowerCase())) {
          return false
        }
        if (filters.type && call.type !== filters.type) {
          return false
        }
        if (filters.environment && call.environment !== filters.environment) {
          return false
        }
        if (filters.outcome && call.outcome !== filters.outcome) {
          return false
        }
        if (filters.evaluationStatus) {
          const isEvaluated = call.evaluationDate !== undefined
          if (filters.evaluationStatus === 'evaluated' && !isEvaluated) {
            return false
          }
          if (filters.evaluationStatus === 'not-evaluated' && isEvaluated) {
            return false
          }
        }
        if (filters.dateFrom && call.callStartTime < filters.dateFrom) {
          return false
        }
        if (filters.dateTo && call.callStartTime > filters.dateTo) {
          return false
        }
        return true
      })
    }

    // Apply pagination
    const limit = filters?.limit || 50
    const offset = filters?.offset || 0

    const paginatedCalls = filteredCalls.slice(offset, offset + limit)

    return {
      calls: paginatedCalls,
      total: filteredCalls.length,
      hasMore: offset + limit < filteredCalls.length
    }
  }

  async save(call: Call): Promise<Call> {
    return await jsonFileDb.saveCall(call)
  }

  async delete(id: string): Promise<boolean> {
    return await jsonFileDb.deleteCallById(id)
  }

  async deleteById(id: string): Promise<boolean> {
    return await jsonFileDb.deleteCallById(id)
  }

  async deleteAll(): Promise<{ deletedCount: number }> {
    return await jsonFileDb.deleteAllCalls()
  }
}
