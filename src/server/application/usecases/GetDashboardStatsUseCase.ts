/**
 * Use case for getting dashboard statistics
 * Contains pure business logic for calculating dashboard metrics
 */

import { CallRepository } from '../../domain/repositories/CallRepository'
import { ValidationError } from '../../domain/errors/DomainError'

export interface AgentPerformance {
  agent: string
  totalCalls: number
  successRate: number
  avgDuration: number
  avgHumanScore: number
  avgLlmScore: number
  evaluatedCalls: number
  evaluationRate: number
}

export interface TimeBasedMetrics {
  date: string
  calls: number
  successRate: number
  avgDuration: number
  evaluations: number
}

export interface CallTypeMetrics {
  type: string
  count: number
  successRate: number
  avgDuration: number
  avgHumanScore: number
}

export interface OutcomeMetrics {
  outcome: string
  count: number
  percentage: number
  avgDuration: number
}

export interface DashboardStats {
  // Overall metrics
  totalCalls: number
  successRate: number
  uniqueAgents: number
  avgDuration: string
  avgHumanScore: number
  avgLlmScore: number
  humanEvaluatedCalls: number
  llmEvaluatedCalls: number
  evaluationRate: number
  
  // Detailed breakdowns
  agentPerformance: AgentPerformance[]
  timeBasedMetrics: TimeBasedMetrics[]
  callTypeMetrics: CallTypeMetrics[]
  outcomeMetrics: OutcomeMetrics[]
  
  // Recent trends
  callsThisWeek: number
  callsLastWeek: number
  evaluationRateThisWeek: number
  evaluationRateLastWeek: number
}

export interface GetDashboardStatsRequest {
  timePeriod?: '30days' | '3months' | '6months' | '1year'
}

export interface GetDashboardStatsResponse {
  success: boolean
  data: DashboardStats
}

export class GetDashboardStatsUseCase {
  constructor(private readonly callRepository: CallRepository) {}

  async execute(request: GetDashboardStatsRequest = {}): Promise<GetDashboardStatsResponse> {
    try {
      // TODO/IMPROVEMENTS: Add caching for dashboard data
      // TODO/IMPROVEMENTS: Add real-time updates
      // TODO/IMPROVEMENTS: Add more sophisticated analytics

      const result = await this.callRepository.list({ limit: 10000 }) // Get all calls for dashboard
      const calls = result.calls

      if (calls.length === 0) {
        return {
          success: true,
          data: {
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
          }
        }
      }

      const timePeriod = request.timePeriod || '30days'
      const stats = this.calculateStats(calls, timePeriod)

      return {
        success: true,
        data: stats
      }
    } catch (error) {
      throw new ValidationError(
        `Failed to get dashboard stats: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }

  private calculateStats(calls: any[], timePeriod: '30days' | '3months' | '6months' | '1year' = '30days'): DashboardStats {
    // Basic metrics
    const totalCalls = calls.length
    const successfulCalls = calls.filter(call => call.outcome === 'success').length
    const successRate = Math.round((successfulCalls / totalCalls) * 100)
    
    const uniqueAgents = new Set(calls.map(call => call.agent)).size
    
    const totalDuration = calls.reduce((sum, call) => sum + call.durationSec, 0)
    const avgDurationSec = totalDuration / totalCalls
    const avgDuration = `${Math.round(avgDurationSec / 60)}m`
    
    const humanEvaluatedCalls = calls.filter(call => call.qaScoreHuman !== null && call.qaScoreHuman !== undefined).length
    const avgHumanScore = humanEvaluatedCalls > 0 
      ? Math.round(calls
          .filter(call => call.qaScoreHuman !== null && call.qaScoreHuman !== undefined)
          .reduce((sum, call) => sum + (call.qaScoreHuman || 0), 0) / humanEvaluatedCalls * 10) // Convert to 0-100 scale
      : 0
    
    const llmEvaluatedCalls = calls.filter(call => call.qaScoreLlm !== null && call.qaScoreLlm !== undefined).length
    const avgLlmScore = llmEvaluatedCalls > 0
      ? Math.round(calls
          .filter(call => call.qaScoreLlm !== null && call.qaScoreLlm !== undefined)
          .reduce((sum, call) => sum + (call.qaScoreLlm || 0), 0) / llmEvaluatedCalls * 100)
      : 0

    const evaluationRate = Math.round((humanEvaluatedCalls / totalCalls) * 100)

    // Agent performance breakdown
    const agentGroups = calls.reduce((acc, call) => {
      if (!acc[call.agent]) {
        acc[call.agent] = []
      }
      acc[call.agent].push(call)
      return acc
    }, {} as Record<string, any[]>)

    const agentPerformance: AgentPerformance[] = Object.entries(agentGroups).map(([agent, agentCalls]) => {
      const calls = agentCalls as any[]
      const agentSuccessfulCalls = calls.filter(call => call.outcome === 'success').length
      const agentSuccessRate = Math.round((agentSuccessfulCalls / calls.length) * 100)
      const agentTotalDuration = calls.reduce((sum, call) => sum + call.durationSec, 0)
      const agentAvgDuration = agentTotalDuration / calls.length
      
      const agentEvaluatedCalls = calls.filter(call => call.qaScoreHuman !== null && call.qaScoreHuman !== undefined).length
      const agentAvgHumanScore = agentEvaluatedCalls > 0
        ? calls
            .filter(call => call.qaScoreHuman !== null && call.qaScoreHuman !== undefined)
            .reduce((sum, call) => sum + (call.qaScoreHuman || 0), 0) / agentEvaluatedCalls * 10 // Convert to 0-100 scale
        : 0

      const agentLlmEvaluatedCalls = calls.filter(call => call.qaScoreLlm !== null && call.qaScoreLlm !== undefined).length
      const agentAvgLlmScore = agentLlmEvaluatedCalls > 0
        ? calls
            .filter(call => call.qaScoreLlm !== null && call.qaScoreLlm !== undefined)
            .reduce((sum, call) => sum + (call.qaScoreLlm || 0), 0) / agentLlmEvaluatedCalls * 100
        : 0

      return {
        agent,
        totalCalls: calls.length,
        successRate: agentSuccessRate,
        avgDuration: Math.round(agentAvgDuration),
        avgHumanScore: Math.round(agentAvgHumanScore),
        avgLlmScore: Math.round(agentAvgLlmScore),
        evaluatedCalls: agentEvaluatedCalls,
        evaluationRate: Math.round((agentEvaluatedCalls / calls.length) * 100),
      }
    }).sort((a, b) => b.totalCalls - a.totalCalls)

    // Time-based metrics based on selected period with smart grouping
    const now = new Date()
    let daysBack: number
    let periodLabel: string
    let groupBy: 'day' | 'week' | 'month'
    
    switch (timePeriod) {
      case '30days':
        daysBack = 30
        periodLabel = 'Last 30 Days'
        groupBy = 'day'
        break
      case '3months':
        daysBack = 90
        periodLabel = 'Last 3 Months'
        groupBy = 'week'
        break
      case '6months':
        daysBack = 180
        periodLabel = 'Last 6 Months'
        groupBy = 'week'
        break
      case '1year':
        daysBack = 365
        periodLabel = 'Last Year'
        groupBy = 'month'
        break
      default:
        daysBack = 30
        periodLabel = 'Last 30 Days'
        groupBy = 'day'
    }
    
    const startDate = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000)
    const recentCalls = calls.filter(call => new Date(call.callStartTime) >= startDate)
    
    const timeBasedMetrics: TimeBasedMetrics[] = this.generateTimeBasedMetrics(recentCalls, now, daysBack, groupBy)

    // Call type metrics
    const typeGroups = calls.reduce((acc, call) => {
      if (!acc[call.type]) {
        acc[call.type] = []
      }
      acc[call.type].push(call)
      return acc
    }, {} as Record<string, any[]>)

    const callTypeMetrics: CallTypeMetrics[] = Object.entries(typeGroups).map(([type, typeCalls]) => {
      const calls = typeCalls as any[]
      const typeSuccessfulCalls = calls.filter(call => call.outcome === 'success').length
      const typeSuccessRate = Math.round((typeSuccessfulCalls / calls.length) * 100)
      const typeTotalDuration = calls.reduce((sum, call) => sum + call.durationSec, 0)
      const typeAvgDuration = typeTotalDuration / calls.length
      
      const typeEvaluatedCalls = calls.filter(call => call.qaScoreHuman !== null && call.qaScoreHuman !== undefined).length
      const typeAvgHumanScore = typeEvaluatedCalls > 0
        ? calls
            .filter(call => call.qaScoreHuman !== null && call.qaScoreHuman !== undefined)
            .reduce((sum, call) => sum + (call.qaScoreHuman || 0), 0) / typeEvaluatedCalls * 10 // Convert to 0-100 scale
        : 0

      return {
        type,
        count: calls.length,
        successRate: typeSuccessRate,
        avgDuration: Math.round(typeAvgDuration),
        avgHumanScore: Math.round(typeAvgHumanScore),
      }
    }).sort((a, b) => b.count - a.count)

    // Outcome metrics
    const outcomeGroups = calls.reduce((acc, call) => {
      const outcome = call.outcome || 'unknown'
      if (!acc[outcome]) {
        acc[outcome] = []
      }
      acc[outcome].push(call)
      return acc
    }, {} as Record<string, any[]>)

    const outcomeMetrics: OutcomeMetrics[] = Object.entries(outcomeGroups).map(([outcome, outcomeCalls]) => {
      const calls = outcomeCalls as any[]
      const outcomeTotalDuration = calls.reduce((sum, call) => sum + call.durationSec, 0)
      const outcomeAvgDuration = outcomeTotalDuration / calls.length

      return {
        outcome,
        count: calls.length,
        percentage: Math.round((calls.length / totalCalls) * 100),
        avgDuration: Math.round(outcomeAvgDuration),
      }
    }).sort((a, b) => b.count - a.count)

    // Weekly trends
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)
    
    const callsThisWeek = calls.filter(call => new Date(call.callStartTime) >= oneWeekAgo).length
    const callsLastWeek = calls.filter(call => {
      const callDate = new Date(call.callStartTime)
      return callDate >= twoWeeksAgo && callDate < oneWeekAgo
    }).length

    const evaluationsThisWeek = calls.filter(call => 
      new Date(call.callStartTime) >= oneWeekAgo && 
      call.qaScoreHuman !== null && call.qaScoreHuman !== undefined
    ).length
    const evaluationsLastWeek = calls.filter(call => {
      const callDate = new Date(call.callStartTime)
      return callDate >= twoWeeksAgo && 
             callDate < oneWeekAgo && 
             call.qaScoreHuman !== null && call.qaScoreHuman !== undefined
    }).length

    const evaluationRateThisWeek = callsThisWeek > 0 ? Math.round((evaluationsThisWeek / callsThisWeek) * 100) : 0
    const evaluationRateLastWeek = callsLastWeek > 0 ? Math.round((evaluationsLastWeek / callsLastWeek) * 100) : 0

    return {
      totalCalls,
      successRate,
      uniqueAgents,
      avgDuration,
      avgHumanScore,
      avgLlmScore,
      humanEvaluatedCalls,
      llmEvaluatedCalls,
      evaluationRate,
      agentPerformance,
      timeBasedMetrics,
      callTypeMetrics,
      outcomeMetrics,
      callsThisWeek,
      callsLastWeek,
      evaluationRateThisWeek,
      evaluationRateLastWeek,
    }
  }

  private generateTimeBasedMetrics(calls: any[], now: Date, daysBack: number, groupBy: 'day' | 'week' | 'month'): TimeBasedMetrics[] {
    const timeBasedMetrics: TimeBasedMetrics[] = []
    
    if (groupBy === 'day') {
      // Daily grouping for 30 days
      for (let i = daysBack - 1; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
        const dateStr = date.toISOString().split('T')[0]
        const dayCalls = calls.filter(call => 
          new Date(call.callStartTime).toISOString().split('T')[0] === dateStr
        )
        
        const daySuccessfulCalls = dayCalls.filter(call => call.outcome === 'success').length
        const daySuccessRate = dayCalls.length > 0 ? Math.round((daySuccessfulCalls / dayCalls.length) * 100) : 0
        const dayAvgDuration = dayCalls.length > 0 
          ? dayCalls.reduce((sum, call) => sum + call.durationSec, 0) / dayCalls.length
          : 0
        const dayEvaluations = dayCalls.filter(call => call.qaScoreHuman !== null && call.qaScoreHuman !== undefined).length

        timeBasedMetrics.push({
          date: dateStr,
          calls: dayCalls.length,
          successRate: daySuccessRate,
          avgDuration: Math.round(dayAvgDuration),
          evaluations: dayEvaluations,
        })
      }
    } else if (groupBy === 'week') {
      // Weekly grouping for 3-6 months
      const weeksBack = Math.ceil(daysBack / 7)
      for (let i = weeksBack - 1; i >= 0; i--) {
        const weekStart = new Date(now.getTime() - (i + 1) * 7 * 24 * 60 * 60 * 1000)
        const weekEnd = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000)
        const weekCalls = calls.filter(call => {
          const callDate = new Date(call.callStartTime)
          return callDate >= weekStart && callDate < weekEnd
        })
        
        const weekSuccessfulCalls = weekCalls.filter(call => call.outcome === 'success').length
        const weekSuccessRate = weekCalls.length > 0 ? Math.round((weekSuccessfulCalls / weekCalls.length) * 100) : 0
        const weekAvgDuration = weekCalls.length > 0 
          ? weekCalls.reduce((sum, call) => sum + call.durationSec, 0) / weekCalls.length
          : 0
        const weekEvaluations = weekCalls.filter(call => call.qaScoreHuman !== null && call.qaScoreHuman !== undefined).length

        timeBasedMetrics.push({
          date: `Week ${weeksBack - i} (${weekStart.toISOString().split('T')[0]})`,
          calls: weekCalls.length,
          successRate: weekSuccessRate,
          avgDuration: Math.round(weekAvgDuration),
          evaluations: weekEvaluations,
        })
      }
    } else if (groupBy === 'month') {
      // Monthly grouping for 1 year
      const monthsBack = 12
      for (let i = monthsBack - 1; i >= 0; i--) {
        const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1)
        const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
        const monthCalls = calls.filter(call => {
          const callDate = new Date(call.callStartTime)
          return callDate >= monthStart && callDate < monthEnd
        })
        
        const monthSuccessfulCalls = monthCalls.filter(call => call.outcome === 'success').length
        const monthSuccessRate = monthCalls.length > 0 ? Math.round((monthSuccessfulCalls / monthCalls.length) * 100) : 0
        const monthAvgDuration = monthCalls.length > 0 
          ? monthCalls.reduce((sum, call) => sum + call.durationSec, 0) / monthCalls.length
          : 0
        const monthEvaluations = monthCalls.filter(call => call.qaScoreHuman !== null && call.qaScoreHuman !== undefined).length

        timeBasedMetrics.push({
          date: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          calls: monthCalls.length,
          successRate: monthSuccessRate,
          avgDuration: Math.round(monthAvgDuration),
          evaluations: monthEvaluations,
        })
      }
    }
    
    return timeBasedMetrics
  }
}
