/**
 * Supabase implementation of CallRepository
 * Handles data persistence using Supabase PostgreSQL database
 */

import { Call, CallFilters, CallListResult } from '../../domain/models/Call'
import { CallRepository } from '../../domain/repositories/CallRepository'
import { supabaseAdmin } from '@/lib/supabase'
import { CallMappers } from '../mappers/callMappers'
import { env } from '@/env'

export class SupabaseCallRepository implements CallRepository {
  private readonly tableName = 'calls'
  private migrationChecked = false

  constructor() {
    // Check if Supabase credentials are available
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Supabase credentials not configured. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.')
    }
  }

  /**
   * Check if database is ready (basic connectivity check)
   */
  private async ensureDatabaseReady(): Promise<void> {
    if (this.migrationChecked) {
      return
    }

    try {
      // Simple connectivity test
      const { error } = await supabaseAdmin
        .from(this.tableName)
        .select('id')
        .limit(1)

      if (error) {
        if (error.code === 'PGRST116' || error.code === 'PGRST205') {
          throw new Error('Database schema not found. Please run the migration first using: npm run migration:up')
        }
        throw error
      }

      this.migrationChecked = true
    } catch (error) {
      console.error('Database connection failed:', error)
      throw error
    }
  }

  /**
   * Upsert multiple calls (insert new or update existing)
   */
  async upsertMany(calls: Call[]): Promise<{ inserted: number; updated: number; skipped: number; errors: string[] }> {
    await this.ensureDatabaseReady()
    
    const results = {
      inserted: 0,
      updated: 0,
      skipped: 0,
      errors: [] as string[]
    }

    try {
      // Convert domain models to persistence DTOs
      const persistenceCalls = calls.map(call => CallMappers.toPersistence(call))

      // Use Supabase upsert with onConflict
      const { data, error } = await supabaseAdmin
        .from(this.tableName)
        .upsert(persistenceCalls as any, {
          onConflict: 'call_id',
          ignoreDuplicates: false
        })
        .select()

      if (error) {
        throw new Error(`Supabase upsert error: ${error.message}`)
      }

      // For upsert, we can't easily distinguish between insert and update
      // We'll count all as inserted for now, but this could be improved
      results.inserted = data?.length || 0

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error during upsert'
      results.errors.push(errorMessage)
    }

    return results
  }

  /**
   * Find a call by its ID
   */
  async findById(id: string): Promise<Call | undefined> {
    await this.ensureDatabaseReady()
    
    try {
      const { data, error } = await supabaseAdmin
        .from(this.tableName)
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned
          return undefined
        }
        throw new Error(`Supabase findById error: ${error.message}`)
      }

      return CallMappers.toDomain(data)
    } catch (error) {
      console.error('Error finding call by ID:', error)
      return undefined
    }
  }

  /**
   * List calls with optional filtering and pagination
   */
  async list(filters?: CallFilters): Promise<CallListResult> {
    await this.ensureDatabaseReady()
    
    try {
      let query = supabaseAdmin
        .from(this.tableName)
        .select('*', { count: 'exact' })

      // Apply filters
      if (filters) {
        if (filters.agent) {
          query = query.eq('agent', filters.agent)
        }
        if (filters.type) {
          query = query.eq('type', filters.type)
        }
        if (filters.environment) {
          query = query.eq('environment', filters.environment)
        }
        if (filters.outcome) {
          query = query.eq('outcome', filters.outcome)
        }
        if (filters.evaluationStatus) {
          if (filters.evaluationStatus === 'evaluated') {
            query = query.or('qa_score_human.not.is.null,qa_score_llm.not.is.null')
          } else {
            query = query.or('qa_score_human.is.null,qa_score_llm.is.null')
          }
        }
        if (filters.dateFrom) {
          query = query.gte('call_start_time', filters.dateFrom.toISOString())
        }
        if (filters.dateTo) {
          query = query.lte('call_start_time', filters.dateTo.toISOString())
        }

        // Apply pagination
        const limit = filters.limit || 50
        const offset = filters.offset || 0
        query = query.range(offset, offset + limit - 1)
      }

      // Order by call_start_time descending by default
      query = query.order('call_start_time', { ascending: false })

      const { data, error, count } = await query

      if (error) {
        throw new Error(`Supabase list error: ${error.message}`)
      }

      const calls = data ? CallMappers.toDomainArray(data) : []
      const total = count || 0
      const limit = filters?.limit || 50
      const offset = filters?.offset || 0
      const hasMore = offset + calls.length < total

      return {
        calls,
        total,
        hasMore
      }
    } catch (error) {
      console.error('Error listing calls:', error)
      return {
        calls: [],
        total: 0,
        hasMore: false
      }
    }
  }

  /**
   * Save a single call (insert or update)
   */
  async save(call: Call): Promise<Call> {
    try {
      const persistenceCall = CallMappers.toPersistence(call)

      const { data, error } = await supabaseAdmin
        .from(this.tableName)
        .upsert(persistenceCall as any, {
          onConflict: 'call_id'
        })
        .select()
        .single()

      if (error) {
        throw new Error(`Supabase save error: ${error.message}`)
      }

      return CallMappers.toDomain(data)
    } catch (error) {
      console.error('Error saving call:', error)
      throw error
    }
  }

  /**
   * Delete a call by its ID
   */
  async delete(id: string): Promise<boolean> {
    try {
      const { error } = await supabaseAdmin
        .from(this.tableName)
        .delete()
        .eq('id', id)

      if (error) {
        throw new Error(`Supabase delete error: ${error.message}`)
      }

      return true
    } catch (error) {
      console.error('Error deleting call:', error)
      return false
    }
  }

  /**
   * Delete all calls
   */
  async deleteAll(): Promise<{ deletedCount: number }> {
    try {
      // First get count
      const { count } = await supabaseAdmin
        .from(this.tableName)
        .select('*', { count: 'exact', head: true })

      // Delete all records
      const { error } = await supabaseAdmin
        .from(this.tableName)
        .delete()
        .neq('id', '') // This will match all records

      if (error) {
        throw new Error(`Supabase deleteAll error: ${error.message}`)
      }

      return { deletedCount: count || 0 }
    } catch (error) {
      console.error('Error deleting all calls:', error)
      return { deletedCount: 0 }
    }
  }

  /**
   * Get call statistics for dashboard
   * This method provides optimized queries for dashboard metrics
   */
  async getCallStats(): Promise<{
    totalCalls: number
    successRate: number
    uniqueAgents: number
    avgDuration: number
    humanEvaluatedCalls: number
    llmEvaluatedCalls: number
    evaluationRate: number
  }> {
    try {
      // Get basic stats
      const { data: basicStats, error: basicError } = await supabaseAdmin
        .from(this.tableName)
        .select('outcome, duration_sec, qa_score_human, qa_score_llm, agent')
        .not('outcome', 'is', null)

      if (basicError) {
        throw new Error(`Supabase basic stats error: ${basicError.message}`)
      }

      const totalCalls = basicStats?.length || 0
      const successfulCalls = basicStats?.filter((call: any) => call.outcome === 'success').length || 0
      const successRate = totalCalls > 0 ? Math.round((successfulCalls / totalCalls) * 100) : 0

      const uniqueAgents = new Set(basicStats?.map((call: any) => call.agent) || []).size

      const totalDuration = basicStats?.reduce((sum: number, call: any) => sum + (call.duration_sec || 0), 0) || 0
      const avgDuration = totalCalls > 0 ? Math.round(totalDuration / totalCalls) : 0

      const humanEvaluatedCalls = basicStats?.filter((call: any) => call.qa_score_human !== null).length || 0
      const llmEvaluatedCalls = basicStats?.filter((call: any) => call.qa_score_llm !== null).length || 0
      const evaluationRate = totalCalls > 0 ? Math.round(((humanEvaluatedCalls + llmEvaluatedCalls) / totalCalls) * 100) : 0

      return {
        totalCalls,
        successRate,
        uniqueAgents,
        avgDuration,
        humanEvaluatedCalls,
        llmEvaluatedCalls,
        evaluationRate
      }
    } catch (error) {
      console.error('Error getting call stats:', error)
      return {
        totalCalls: 0,
        successRate: 0,
        uniqueAgents: 0,
        avgDuration: 0,
        humanEvaluatedCalls: 0,
        llmEvaluatedCalls: 0,
        evaluationRate: 0
      }
    }
  }
}
