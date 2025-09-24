/**
 * HTTP controller for CSV import functionality
 * Maps HTTP requests to use cases
 */

import { NextRequest, NextResponse } from 'next/server'
import { ImportCsvUseCase, ImportCsvRequest } from '../../../application/usecases/ImportCsvUseCase'
import { DomainError } from '../../../domain/errors/DomainError'

export class ImportCsvController {
  constructor(private readonly importCsvUseCase: ImportCsvUseCase) {}

  async handlePost(request: NextRequest): Promise<NextResponse> {
    try {
      // TODO/IMPROVEMENTS: Add zod schema validation for multipart & CSV rows
      // TODO/IMPROVEMENTS: Add server-to-server OAuth (webhook auth)
      // TODO/IMPROVEMENTS: Add rate limiting and request size limits
      // TODO/IMPROVEMENTS: Add proper error logging and monitoring
      // TODO/IMPROVEMENTS: Replace in-memory repo with Prisma (Supabase)

      const contentType = request.headers.get('content-type') || ''
      
      let csvData: string
      let skipLlmEvaluation = false

      if (contentType.includes('multipart/form-data')) {
        // Handle file upload
        const formData = await request.formData()
        const file = formData.get('file') as File
        
        if (!file) {
          return NextResponse.json(
            { error: 'No file provided' },
            { status: 400 }
          )
        }

        if (!file.name.toLowerCase().endsWith('.csv')) {
          return NextResponse.json(
            { error: 'File must be a CSV' },
            { status: 400 }
          )
        }

        csvData = await file.text()
        skipLlmEvaluation = formData.get('skipLlmEvaluation') === 'true'
      } else {
        // Handle JSON body (backward compatibility)
        const body = await request.json()
        
        if (!body.csvData || typeof body.csvData !== 'string') {
          return NextResponse.json(
            { error: 'csvData is required and must be a string' },
            { status: 400 }
          )
        }

        csvData = body.csvData
        skipLlmEvaluation = body.skipLlmEvaluation || false
      }

      const importRequest: ImportCsvRequest = {
        csvData,
        skipLlmEvaluation,
      }

      const result = await this.importCsvUseCase.execute(importRequest)

      return NextResponse.json({
        success: result.success,
        data: {
          inserted: result.inserted,
          updated: result.updated,
          skipped: result.skipped,
          llmEvaluated: result.llmEvaluated,
          errors: result.errors,
          warnings: result.warnings,
        },
      })
    } catch (error) {
      console.error('Import CSV error:', error)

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
