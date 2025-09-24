/**
 * Calls page - View component
 * Uses MVVM pattern with viewmodel hook
 */

'use client'

import { useState, useEffect } from 'react'
import { useCallsViewModel } from './viewmodel'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDate, formatDuration, formatScore } from '@/lib/format'
import { Bot, Loader2, ChevronLeft, ChevronRight, Save, Search, X } from 'lucide-react'

export default function CallsPage() {
  const { 
    calls, 
    selectedCall, 
    selectedCallId,
    isLoading, 
    error, 
    setError,
    isSaving,
    successMessage,
    filters,
    uniqueCallTypes,
    refreshCalls, 
    updateFilters,
    selectCall,
    clearSelectedCall,
    navigateToPrevious,
    navigateToNext,
    updateCall,
    evaluateWithLlm,
    evaluatingCalls
  } = useCallsViewModel()

  const [editingCall, setEditingCall] = useState<{
    qaScoreHuman?: number
    qaNotesHuman?: string
  }>({})

  const handleCallSelect = (callId: string) => {
    selectCall(callId)
    // The useEffect will handle resetting the editing state
  }

  const handleSave = async () => {
    if (selectedCallId && editingCall) {
      // Validate that either human score or human notes is provided
      if (!editingCall.qaScoreHuman && !editingCall.qaNotesHuman) {
        setError('Please provide either a human score or human notes to evaluate the call')
        return
      }

      // Validate human score is within 0-10 range
      if (editingCall.qaScoreHuman !== undefined && (editingCall.qaScoreHuman < 0 || editingCall.qaScoreHuman > 10)) {
        setError('Human score must be between 0 and 10')
        return
      }
      
      try {
        await updateCall(selectedCallId, editingCall)
        // After successful save, navigate to next row if it exists
        navigateToNext()
      } catch (error) {
        // Error handling is already done in the viewmodel
        console.error('Failed to save call evaluation:', error)
      }
    }
  }

  const handleFilterChange = (key: string, value: string) => {
    updateFilters({ [key]: value || undefined })
  }

  // Reset editing state when selected call changes
  useEffect(() => {
    if (selectedCall) {
      setEditingCall({
        qaScoreHuman: selectedCall.qaScoreHuman,
        qaNotesHuman: selectedCall.qaNotesHuman
      })
    } else {
      setEditingCall({})
    }
  }, [selectedCall])

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Call Records</h1>
            <p className="text-muted-foreground">
              View and manage your call records
              {!isLoading && (
                <span className="ml-2 text-sm font-medium text-blue-600">
                  ({calls.length} {calls.length === 1 ? 'call' : 'calls'} shown)
                </span>
              )}
            </p>
          </div>
          <Button onClick={refreshCalls} disabled={isLoading}>
            {isLoading ? 'Loading...' : 'Refresh'}
          </Button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search by agent..."
              value={filters.agent || ''}
              onChange={(e) => handleFilterChange('agent', e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md w-full"
            />
          </div>
          <select
            value={filters.type || ''}
            onChange={(e) => handleFilterChange('type', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md"
          >
            <option value="">All Types</option>
            {uniqueCallTypes.map(type => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={filters.environment || ''}
            onChange={(e) => handleFilterChange('environment', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md"
          >
            <option value="">All Environments</option>
            <option value="production">Production</option>
            <option value="staging">Staging</option>
            <option value="development">Development</option>
          </select>
          <select
            value={filters.outcome || ''}
            onChange={(e) => handleFilterChange('outcome', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md"
          >
            <option value="">All Outcomes</option>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
            <option value="abandoned">Abandoned</option>
          </select>
          <select
            value={filters.evaluationStatus || ''}
            onChange={(e) => handleFilterChange('evaluationStatus', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md"
          >
            <option value="">All Evaluations</option>
            <option value="evaluated">Evaluated</option>
            <option value="not-evaluated">Not Evaluated</option>
          </select>
          <div className="flex gap-2">
            <input
              type="date"
              value={filters.dateFrom ? filters.dateFrom.toISOString().split('T')[0] : ''}
              onChange={(e) => handleFilterChange('dateFrom', e.target.value ? new Date(e.target.value).toISOString() : '')}
              className="px-4 py-2 border border-gray-300 rounded-md flex-1"
            />
            <input
              type="date"
              value={filters.dateTo ? filters.dateTo.toISOString().split('T')[0] : ''}
              onChange={(e) => handleFilterChange('dateTo', e.target.value ? new Date(e.target.value).toISOString() : '')}
              className="px-4 py-2 border border-gray-300 rounded-md flex-1"
            />
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4 m-6">
          <p className="text-destructive font-medium">Error:</p>
          <p className="text-destructive/80">{error}</p>
        </div>
      )}

      {/* Success Display */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4 m-6">
          <p className="text-green-800 font-medium">Success:</p>
          <p className="text-green-700">{successMessage}</p>
        </div>
      )}

      {/* Detail Panel - Top */}
      {selectedCall && (
        <div className="border-b bg-gray-50 p-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Call Details</h2>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={navigateToPrevious}
                  disabled={calls.findIndex(c => c.id === selectedCallId) === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={navigateToNext}
                  disabled={calls.findIndex(c => c.id === selectedCallId) === calls.length - 1}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={clearSelectedCall}
                  className="ml-2"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Basic Info */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{selectedCall.callId}</CardTitle>
                  <CardDescription>
                    {selectedCall.agent} • {selectedCall.type} • {selectedCall.environment || 'N/A'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm">
                    <p><strong>Date:</strong> {formatDate(selectedCall.callStartTime)}</p>
                    <p><strong>Duration:</strong> {formatDuration(selectedCall.durationSec)}</p>
                    <p><strong>Outcome:</strong> {selectedCall.outcome || 'N/A'}</p>
                    {selectedCall.endedReason && <p><strong>Ended Reason:</strong> {selectedCall.endedReason}</p>}
                    {selectedCall.customerName && <p><strong>Customer:</strong> {selectedCall.customerName}</p>}
                    {selectedCall.customerPhone && <p><strong>Phone:</strong> {selectedCall.customerPhone}</p>}
                  </div>

                  {/* Audio Player */}
                  {selectedCall.audioUrl && (
                    <div className="border-t pt-4">
                      <div className="mb-3">
                        <span className="text-sm font-medium">Call Recording</span>
                      </div>
                      
                      <audio
                        key={selectedCall.id}
                        controls
                        className="w-full"
                        preload="metadata"
                      >
                        <source src={selectedCall.audioUrl} type="audio/mpeg" />
                        <source src={selectedCall.audioUrl} type="audio/wav" />
                        <source src={selectedCall.audioUrl} type="audio/ogg" />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                  )}

                  {!selectedCall.audioUrl && (
                    <div className="border-t pt-4">
                      <p className="text-sm text-gray-500 italic">No audio recording available</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* QA Scores */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">QA Scores</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Human Score (0-10)</label>
                    <input
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      value={editingCall.qaScoreHuman || ''}
                      onChange={(e) => setEditingCall(prev => ({ ...prev, qaScoreHuman: parseFloat(e.target.value) || undefined }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Human Notes</label>
                    <textarea
                      value={editingCall.qaNotesHuman || ''}
                      onChange={(e) => setEditingCall(prev => ({ ...prev, qaNotesHuman: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md h-20 resize-none"
                      placeholder="Enter QA notes..."
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">LLM Score (not implemented yet)</p>
                      <p className="text-sm text-muted-foreground">{formatScore(selectedCall.qaScoreLlm)}</p>
                    </div>
                    {!selectedCall.qaScoreLlm && selectedCall.summaryText && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => evaluateWithLlm(selectedCall.id)}
                        disabled
                        className="flex items-center gap-2"
                      >
                        {evaluatingCalls.has(selectedCall.id) ? (
                          <>
                            <Loader2 className="h-3 w-3 animate-spin" />
                            Evaluating...
                          </>
                        ) : (
                          <>
                            <Bot className="h-3 w-3" />
                            Evaluate with LLM
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                  {selectedCall.qaNotesLlm && (
                    <div>
                      <p className="text-sm font-medium">LLM Notes</p>
                      <p className="text-sm text-muted-foreground">{selectedCall.qaNotesLlm}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Summary and Save */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedCall.summaryText ? (
                    <div className="text-sm text-muted-foreground max-h-40 overflow-y-auto">
                      {selectedCall.summaryText}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No summary available</p>
                  )}
                  
                  {/* Save Button */}
                  <Button
                    onClick={handleSave}
                    disabled={isSaving || (!editingCall.qaScoreHuman && !editingCall.qaNotesHuman)}
                    className="w-full flex items-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {selectedCall?.evaluationDate ? 'Updating...' : 'Evaluating...'}
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        {selectedCall?.evaluationDate ? 'Update Evaluation' : 'Evaluate Call'}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Main Content - Table */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading calls...</p>
          </div>
        ) : calls.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No calls found. Import some data to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Call ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Outcome</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Human Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">LLM Score</th>
                  </tr>
                </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {calls.map((call) => (
                  <tr
                    key={call.id}
                    onClick={() => handleCallSelect(call.id)}
                    className={`cursor-pointer hover:bg-gray-50 ${
                      selectedCallId === call.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                    }`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {call.evaluationDate ? (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          Evaluated
                        </span>
                      ) : (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                          Not Evaluated
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {call.callId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {call.agent}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        call.type === 'inbound' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {call.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(call.callStartTime)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDuration(call.durationSec)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {call.outcome || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {(call.qaScoreHuman !== undefined && call.qaScoreHuman !== null) ? `${call.qaScoreHuman}/10` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatScore(call.qaScoreLlm)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
