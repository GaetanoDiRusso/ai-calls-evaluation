/**
 * Use case for importing CSV data
 * Contains pure business logic
 */

import { Call } from '../../domain/models/Call'
import { CallRepository } from '../../domain/repositories/CallRepository'
import { LlmJudgeService } from '../../domain/services/LlmJudgeService'
import { ValidationError } from '../../domain/errors/DomainError'
import { CallMappers } from '../../data/mappers/callMappers'

export interface ImportCsvRequest {
  csvData: string
  skipLlmEvaluation?: boolean
}

export interface ImportCsvResponse {
  success: boolean
  inserted: number
  updated: number
  skipped: number
  errors: string[]
  warnings: string[]
  llmEvaluated: number
}

export class ImportCsvUseCase {
  constructor(
    private readonly callRepository: CallRepository,
    private readonly llmJudgeService: LlmJudgeService
  ) {}

  async execute(request: ImportCsvRequest): Promise<ImportCsvResponse> {
    // TODO/IMPROVEMENTS: Add zod schema validation for CSV format
    // TODO/IMPROVEMENTS: Add proper CSV parsing with error handling
    // TODO/IMPROVEMENTS: Add transaction support for batch operations

    try {
      // Parse CSV data using the robust mapper
      const { calls, errors: parseErrors, warnings } = this.parseCsvData(request.csvData)
      
      if (calls.length === 0) {
        throw new ValidationError('No valid call data found in CSV')
      }

      // Upsert calls to repository with duplicate detection
      const { inserted, updated, skipped, errors: duplicateErrors } = await this.callRepository.upsertMany(calls)

      let llmEvaluated = 0
      const errors: string[] = [...parseErrors, ...duplicateErrors]

      // LLM evaluation will be done manually through the app interface
      // No automatic LLM evaluation during import
      llmEvaluated = 0

      return {
        success: true,
        inserted,
        updated,
        skipped,
        errors,
        warnings,
        llmEvaluated,
      }
    } catch (error) {
      throw new ValidationError(
        `Failed to import CSV: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }

  private parseCsvData(csvData: string): { calls: Call[]; errors: string[]; warnings: string[] } {
    // TODO/IMPROVEMENTS: Add support for different CSV delimiters and encodings
    // TODO/IMPROVEMENTS: Add streaming support for large files
    // TODO/IMPROVEMENTS: Add CSV schema validation
    
    try {
      const { parse } = require('csv-parse/sync')
      
      const records = parse(csvData, {
        columns: true, // Use first row as column headers
        skip_empty_lines: true,
        trim: true,
        relax_column_count: true, // Allow different number of columns per row
      })

      if (!records || records.length === 0) {
        return { calls: [], errors: ['CSV must have at least a header row and one data row'], warnings: [] }
      }


      return CallMappers.csvRowsToDomain(records)
    } catch (error) {
      return { 
        calls: [], 
        errors: [`CSV parsing failed: ${error instanceof Error ? error.message : 'Unknown error'}`], 
        warnings: [] 
      }
    }
  }
}
