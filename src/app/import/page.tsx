/**
 * Import page - View component
 * Uses MVVM pattern with viewmodel hook
 */

'use client'

import { useImportViewModel } from './viewmodel'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Upload, FileText, CheckCircle, AlertCircle, Info } from 'lucide-react'

export default function ImportPage() {
  const {
    file,
    previewData,
    result,
    isLoading,
    error,
    handleFileSelect,
    handleImport,
    handleClear,
  } = useImportViewModel()

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Import CSV Data
        </h1>
        <p className="text-muted-foreground">
          Upload and process call data from CSV files. QA and LLM evaluation will be done manually in the Calls page.
        </p>
      </div>

      <div className="space-y-6">
        {/* File Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              CSV File Upload
            </CardTitle>
            <CardDescription>
              Select a CSV file to import call data. The system will automatically detect column mappings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="csv-upload"
                  disabled={isLoading}
                />
                <label
                  htmlFor="csv-upload"
                  className="cursor-pointer flex flex-col items-center gap-4"
                >
                  <FileText className="h-12 w-12 text-muted-foreground" />
                  <div>
                    <p className="text-lg font-medium">
                      {file ? file.name : 'Click to select CSV file'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      or drag and drop your CSV file here
                    </p>
                  </div>
                </label>
              </div>

              {file && (
                <div className="flex gap-2">
                  <Button onClick={handleImport} disabled={isLoading} className="flex-1">
                    {isLoading ? 'Processing...' : 'Import CSV'}
                  </Button>
                  <Button onClick={handleClear} variant="outline" disabled={isLoading}>
                    Clear
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Preview Section */}
        {previewData && previewData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                CSV Preview (First 20 rows)
              </CardTitle>
              <CardDescription>
                Preview of the core call data that will be imported
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      {Object.keys(previewData[0]).map((key) => (
                        <th key={key} className="text-left p-2 font-medium">
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewData.slice(0, 20).map((row, index) => (
                      <tr key={index} className="border-b">
                        {/* eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars */}
                        {Object.entries(row).map(([_key, value], cellIndex) => (
                          <td key={cellIndex} className="p-2 text-muted-foreground">
                            {String(value).length > 30 
                              ? `${String(value).substring(0, 30)}...` 
                              : String(value)
                            }
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Section */}
        {result && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Import Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{result.inserted}</div>
                  <div className="text-sm text-muted-foreground">Inserted</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{result.updated}</div>
                  <div className="text-sm text-muted-foreground">Updated</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-600">{result.skipped}</div>
                  <div className="text-sm text-muted-foreground">Skipped</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{result.llmEvaluated}</div>
                  <div className="text-sm text-muted-foreground">LLM Evaluated</div>
                </div>
              </div>

              {result.errors?.length > 0 && (
                <div className="mb-4">
                  <h4 className="font-medium text-destructive mb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Errors ({result.errors?.length})
                  </h4>
                  <div className="bg-destructive/10 rounded-md p-3">
                    <ul className="text-sm space-y-1">
                      {result.errors?.map((error, index) => (
                        <li key={index} className="text-destructive">• {error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {result.warnings?.length > 0 && (
                <div className="mb-4">
                  <h4 className="font-medium text-yellow-600 mb-2 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    Warnings ({result.warnings?.length})
                  </h4>
                  <div className="bg-yellow-50 rounded-md p-3">
                    <ul className="text-sm space-y-1">
                      {result.warnings?.map((warning, index) => (
                        <li key={index} className="text-yellow-700">• {warning}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Error Display */}
        {error && (
          <Card className="border-destructive">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-5 w-5" />
                <span className="font-medium">Import Error</span>
              </div>
              <p className="mt-2 text-sm text-destructive/80">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Info Section */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="font-medium text-blue-900 mb-2">Manual QA/LLM Workflow</h3>
                <p className="text-sm text-blue-700">
                  The system will import core call data (call_id, type, summary, etc.) from your CSV. 
                  QA scores and LLM evaluation will be done manually through the Calls page interface 
                  by your review team.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CSV Format Requirements */}
        <Card>
          <CardHeader>
            <CardTitle>CSV Format Requirements</CardTitle>
            <CardDescription>
              The system will process these core call data columns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-3">Core Call Data</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• <code>call_id</code> → Call identifier</li>
                  <li>• <code>type</code> → Call type (any string value)</li>
                  <li>• <code>ended_reason</code> → How the call ended</li>
                  <li>• <code>assistant</code> → Agent/assistant name</li>
                  <li>• <code>customer_phone_number</code> → Customer phone</li>
                  <li>• <code>customer_name</code> → Customer name</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-3">Additional Data</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• <code>insurance</code> → Insurance provider</li>
                  <li>• <code>dob</code> → Date of birth</li>
                  <li>• <code>call_reason</code> → Reason for call</li>
                  <li>• <code>call_start_time</code> → Call start time</li>
                  <li>• <code>duration</code> → Call duration</li>
                  <li>• <code>call_ended_time</code> → Call end time</li>
                </ul>
              </div>
            </div>
            <div className="mt-4 p-3 bg-blue-50 rounded-md">
              <p className="text-sm text-blue-700">
                <strong>Note:</strong> Other columns in your CSV will be ignored. 
                Only the core call data listed above will be imported and processed.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
