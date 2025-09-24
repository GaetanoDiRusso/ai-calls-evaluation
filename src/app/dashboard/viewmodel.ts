/**
 * Dashboard page ViewModel
 * Handles state and business logic for the dashboard page
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import { ServiceContainer } from '@/services/ServiceContainer'
import { IDashboardService } from '@/services/interfaces/IDashboardService'

import { DashboardStats } from '@/services/interfaces/IDashboardService'

export function useDashboardViewModel() {
  const dashboardService: IDashboardService = ServiceContainer.getDashboardService()
  
  const [timePeriod, setTimePeriod] = useState<'30days' | '3months' | '6months' | '1year'>('30days')
  const [stats, setStats] = useState<DashboardStats>({
    totalCalls: 0,
    successRate: 0,
    uniqueAgents: 0,
    avgDuration: '0m',
    avgHumanScore: 0,
    avgLlmScore: 0,
    humanEvaluatedCalls: 0,
    llmEvaluatedCalls: 0,
    evaluationRate: 0,
    agentPerformance: [],
    timeBasedMetrics: [],
    callTypeMetrics: [],
    outcomeMetrics: [],
    callsThisWeek: 0,
    callsLastWeek: 0,
    evaluationRateThisWeek: 0,
    evaluationRateLastWeek: 0,
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await dashboardService.getDashboardStats(timePeriod)

      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch dashboard data')
      }

      setStats(response.data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [dashboardService, timePeriod])

  const refreshStats = () => {
    fetchStats()
  }

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return {
    stats,
    isLoading,
    error,
    refreshStats,
    timePeriod,
    setTimePeriod,
  }
}
