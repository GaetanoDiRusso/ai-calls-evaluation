/**
 * Interface for dashboard service
 * Defines contract for dashboard-related operations
 */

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

export interface DashboardResponse {
  success: boolean
  data: DashboardStats
  error?: string
}

export interface IDashboardService {
  getDashboardStats(timePeriod?: '30days' | '3months' | '6months' | '1year'): Promise<DashboardResponse>
}
