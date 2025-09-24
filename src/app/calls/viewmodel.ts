/**
 * Calls page ViewModel
 * Handles state and business logic for the calls page
 */

'use client'

import { useState, useEffect } from 'react'
import { Call, CallFilters } from '@/server/domain/models/Call'
import { ServiceContainer } from '@/services/ServiceContainer'
import { ICallsService } from '@/services/interfaces/ICallsService'

export function useCallsViewModel() {
  // Service instance
  const callsService: ICallsService = ServiceContainer.getCallsService()

  // State
  const [calls, setCalls] = useState<Call[]>([])
  const [filteredCalls, setFilteredCalls] = useState<Call[]>([])
  const [selectedCallId, setSelectedCallId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [evaluatingCalls, setEvaluatingCalls] = useState<Set<string>>(new Set())
  const [filters, setFilters] = useState<CallFilters>({})
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const fetchCalls = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // TODO/IMPROVEMENTS: Add pagination support
      // TODO/IMPROVEMENTS: Add filtering and sorting options
      // TODO/IMPROVEMENTS: Add real-time updates with WebSocket
      // TODO/IMPROVEMENTS: Add caching layer for better performance

      const response = await callsService.getCalls({ limit: 10000 }) // Request a high limit to get all calls

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch calls')
      }

      setCalls(response.data?.calls || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const refreshCalls = () => {
    fetchCalls()
  }

  const applyFilters = (callsToFilter: Call[], filterOptions: CallFilters) => {
    return callsToFilter.filter(call => {
      if (filterOptions.agent && !call.agent.toLowerCase().includes(filterOptions.agent.toLowerCase())) {
        return false
      }
      if (filterOptions.type && call.type !== filterOptions.type) {
        return false
      }
      if (filterOptions.environment && call.environment !== filterOptions.environment) {
        return false
      }
      if (filterOptions.outcome && call.outcome !== filterOptions.outcome) {
        return false
      }
      if (filterOptions.evaluationStatus) {
        const isEvaluated = call.evaluationDate !== undefined
        if (filterOptions.evaluationStatus === 'evaluated' && !isEvaluated) {
          return false
        }
        if (filterOptions.evaluationStatus === 'not-evaluated' && isEvaluated) {
          return false
        }
      }
      if (filterOptions.dateFrom && call.callStartTime < filterOptions.dateFrom) {
        return false
      }
      if (filterOptions.dateTo && call.callStartTime > filterOptions.dateTo) {
        return false
      }
      return true
    })
  }

  const updateFilters = (newFilters: Partial<CallFilters>) => {
    const updatedFilters = { ...filters, ...newFilters }
    setFilters(updatedFilters)
    const filtered = applyFilters(calls, updatedFilters)
    setFilteredCalls(filtered)
  }

  const selectCall = (callId: string) => {
    setSelectedCallId(callId)
  }

  const clearSelectedCall = () => {
    setSelectedCallId(null)
  }

  const getSelectedCall = () => {
    return calls.find(call => call.id === selectedCallId) || null
  }

  const getSelectedCallIndex = () => {
    return filteredCalls.findIndex(call => call.id === selectedCallId)
  }

  const navigateToPrevious = () => {
    const currentIndex = getSelectedCallIndex()
    if (currentIndex > 0) {
      setSelectedCallId(filteredCalls[currentIndex - 1].id)
    }
  }

  const navigateToNext = () => {
    const currentIndex = getSelectedCallIndex()
    if (currentIndex < filteredCalls.length - 1) {
      setSelectedCallId(filteredCalls[currentIndex + 1].id)
    }
  }

  const updateCall = async (callId: string, updates: Partial<Call>) => {
    setIsSaving(true)
    setError(null)
    setSuccessMessage(null)

    try {
      // Prepare update request
      const updateRequest = {
        qaScoreHuman: updates.qaScoreHuman,
        qaNotesHuman: updates.qaNotesHuman,
        qaScoreLlm: updates.qaScoreLlm,
        qaNotesLlm: updates.qaNotesLlm
      }

      // Call the service to persist changes
      const response = await callsService.updateCall(callId, updateRequest)

      if (!response.success) {
        throw new Error(response.error || 'Failed to update call')
      }

      // Update local state with the response from the server
      const updatedCall = response.data?.call
      if (updatedCall) {
        setCalls(prevCalls => 
          prevCalls.map(call => 
            call.id === callId ? updatedCall : call
          )
        )
        setFilteredCalls(prevCalls => 
          prevCalls.map(call => 
            call.id === callId ? updatedCall : call
          )
        )
        
        // Show success message
        setSuccessMessage('Call evaluation saved successfully!')
        setTimeout(() => setSuccessMessage(null), 3000)
      }
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update call'
      setError(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  const evaluateWithLlm = async (callId: string) => {
    setEvaluatingCalls(prev => new Set(prev).add(callId))
    setError(null)

    try {
      // TODO/IMPROVEMENTS: Add progress tracking for LLM evaluation
      // TODO/IMPROVEMENTS: Add retry logic for failed evaluations
      // TODO/IMPROVEMENTS: Add batch evaluation support

      const response = await callsService.evaluateWithLlm(callId)

      if (!response.success) {
        throw new Error(response.error || 'LLM evaluation failed')
      }

      // Persist the LLM evaluation results
      if (response.data) {
        await updateCall(callId, {
          qaScoreLlm: response.data.qaScoreLlm,
          qaNotesLlm: response.data.qaNotesLlm
        })
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'LLM evaluation failed'
      setError(errorMessage)
    } finally {
      setEvaluatingCalls(prev => {
        const newSet = new Set(prev)
        newSet.delete(callId)
        return newSet
      })
    }
  }

  useEffect(() => {
    fetchCalls()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const filtered = applyFilters(calls, filters)
    setFilteredCalls(filtered)
  }, [calls, filters])

  // Get unique call types from all calls
  const getUniqueCallTypes = () => {
    const types = new Set(calls.map(call => call.type).filter(Boolean))
    return Array.from(types).sort()
  }

  return {
    calls: filteredCalls,
    allCalls: calls,
    selectedCallId,
    selectedCall: getSelectedCall(),
    isLoading,
    error,
    setError,
    isSaving,
    successMessage,
    filters,
    uniqueCallTypes: getUniqueCallTypes(),
    refreshCalls,
    updateFilters,
    selectCall,
    clearSelectedCall,
    navigateToPrevious,
    navigateToNext,
    updateCall,
    evaluateWithLlm,
    evaluatingCalls,
  }
}
