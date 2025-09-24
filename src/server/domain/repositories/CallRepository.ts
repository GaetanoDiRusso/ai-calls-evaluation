/**
 * Repository interface for Call entity
 * Abstracts data persistence and retrieval of domain entities
 */

import { Call, CallFilters, CallListResult } from '../models/Call'

export interface CallRepository {
  /**
   * Upsert multiple calls (insert new or update existing)
   * @param calls Array of calls to upsert
   * @returns Summary of operation results
   */
  upsertMany(calls: Call[]): Promise<{ inserted: number; updated: number; skipped: number; errors: string[] }>

  /**
   * Find a call by its ID
   * @param id The call ID
   * @returns The call if found, undefined otherwise
   */
  findById(id: string): Promise<Call | undefined>

  /**
   * List calls with optional filtering and pagination
   * @param filters Optional filters and pagination parameters
   * @returns Paginated list of calls
   */
  list(filters?: CallFilters): Promise<CallListResult>


  /**
   * Save a single call (insert or update)
   * @param call The call to save
   * @returns The saved call
   */
  save(call: Call): Promise<Call>

  /**
   * Delete a call by its ID
   * @param id Call ID
   * @returns True if deleted, false if not found
   */
  delete(id: string): Promise<boolean>

  /**
   * Delete all calls
   * @returns Number of calls deleted
   */
  deleteAll(): Promise<{ deletedCount: number }>
}
