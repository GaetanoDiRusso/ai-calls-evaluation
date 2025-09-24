/**
 * Import page ViewModel
 * Handles state and business logic for the import page
 */

'use client'

import { useState } from 'react'
import { fetcher } from '@/lib/fetcher'

interface ImportResult {
  inserted: number
  updated: number
  skipped: number
  llmEvaluated: number
  errors: string[]
  warnings: string[]
}

export function useImportViewModel() {
  const [file, setFile] = useState<File | null>(null)
  const [previewData, setPreviewData] = useState<Record<string, any>[]>([])
  const [result, setResult] = useState<ImportResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const parseCsvPreview = (csvText: string): Record<string, any>[] => {
    // TODO/IMPROVEMENTS: Add support for different delimiters and encodings
    // TODO/IMPROVEMENTS: Add CSV schema validation and column detection
    // TODO/IMPROVEMENTS: Add progress tracking for large files
    
    try {
      const Papa = require('papaparse')
      
      const result = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        trimHeaders: true,
        transformHeader: (header: string) => header.trim(),
        preview: 20, // Only parse first 20 rows for preview
      })

      if (result.errors && result.errors.length > 0) {
        console.warn('CSV parsing warnings:', result.errors)
      }

      const records = result.data as Record<string, any>[]
      
      // Filter to only show the specific columns requested
      const targetColumns = [
        'call_id', 'type', 'ended_reason', 'assistant', 'customer_phone_number', 
        'customer_name', 'insurance', 'dob', 'call_reason', 'call_start_time', 
        'duration', 'call_ended_time'
      ]
      
      return records.map(record => {
        const filteredRecord: Record<string, any> = {}
        targetColumns.forEach(column => {
          // eslint-disable-next-line no-prototype-builtins
          if (record.hasOwnProperty(column)) {
            filteredRecord[column] = record[column] || ''
          }
        })
        return filteredRecord
      }).filter(record => Object.keys(record).length > 0) // Remove empty records
    } catch (error) {
      console.error('CSV parsing error:', error)
      return []
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (!selectedFile) return

    if (!selectedFile.name.toLowerCase().endsWith('.csv')) {
      setError('Please select a CSV file')
      return
    }

    setFile(selectedFile)
    setError(null)
    setResult(null)

    // Parse CSV for preview
    const reader = new FileReader()
    reader.onload = (e) => {
      const csvText = e.target?.result as string
      const preview = parseCsvPreview(csvText)
      setPreviewData(preview)
    }
    reader.readAsText(selectedFile)
  }

  const handleImport = async () => {
    if (!file) return

    setIsLoading(true)
    setError(null)

    try {
      // TODO/IMPROVEMENTS: Add file size validation
      // TODO/IMPROVEMENTS: Add progress tracking for large files
      // TODO/IMPROVEMENTS: Add drag and drop functionality
      // TODO/IMPROVEMENTS: Add CSV schema preview with detected aliases

      const formData = new FormData()
      formData.append('file', file)
      formData.append('skipLlmEvaluation', 'false')

      const response = await fetcher<{
        success: boolean
        data: {
          inserted: number
          updated: number
          skipped: number
          llmEvaluated: number
          errors: string[]
          warnings: string[]
        }
      }>('/api/import', {
        method: 'POST',
        body: formData,
      })

      if (!response.success) {
        throw new Error(response.error || 'Import failed')
      }

      setResult(response.data!.data)
      
      // Clear the form after successful import
      setFile(null)
      setPreviewData([])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    setFile(null)
    setPreviewData([])
    setResult(null)
    setError(null)
  }

  return {
    file,
    previewData,
    result,
    isLoading,
    error,
    handleFileSelect,
    handleImport,
    handleClear,
  }
}
