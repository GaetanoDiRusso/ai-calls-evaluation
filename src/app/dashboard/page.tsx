/**
 * Dashboard page - View component
 * Uses MVVM pattern with viewmodel hook
 */

'use client'

import { useDashboardViewModel } from './viewmodel'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart3, TrendingUp, Users, Clock, Target, CheckCircle, XCircle, AlertCircle, Calendar, Award, Activity, ChevronDown } from 'lucide-react'

export default function DashboardPage() {
  const { stats, isLoading, error, refreshStats, timePeriod, setTimePeriod } = useDashboardViewModel()

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Analyze call performance and insights
        </p>
      </div>

      <div className="mb-6">
        <Button onClick={refreshStats} disabled={isLoading}>
          {isLoading ? 'Loading...' : 'Refresh'}
        </Button>
      </div>

      {error && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4 mb-6">
          <p className="text-destructive font-medium">Error:</p>
          <p className="text-destructive/80">{error}</p>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overview Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Calls</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalCalls}</div>
                <p className="text-xs text-muted-foreground">
                  All time calls
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.successRate}%</div>
                <p className="text-xs text-muted-foreground">
                  Successful calls
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Agents</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.uniqueAgents}</div>
                <p className="text-xs text-muted-foreground">
                  Active agents
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Evaluation Rate</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.evaluationRate}%</div>
                <p className="text-xs text-muted-foreground">
                  {stats.humanEvaluatedCalls + stats.llmEvaluatedCalls} of {stats.totalCalls} calls evaluated
                </p>
              </CardContent>
            </Card>
          </div>

          {/* QA Scores and Performance */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Human QA Scores</CardTitle>
                <CardDescription>
                  Average quality scores from human evaluators
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.avgHumanScore}%</div>
                <p className="text-sm text-muted-foreground">
                  Based on {stats.humanEvaluatedCalls} calls
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>LLM QA Scores</CardTitle>
                <CardDescription>
                  Average quality scores from AI evaluation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.avgLlmScore}%</div>
                <p className="text-sm text-muted-foreground">
                  Based on {stats.llmEvaluatedCalls} calls
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Avg Duration</CardTitle>
                <CardDescription>
                  Average call duration
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.avgDuration}</div>
                <p className="text-sm text-muted-foreground">
                  Per call
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Trends */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Call Volume Trends</CardTitle>
                <CardDescription>
                  This week vs last week
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">This Week</span>
                    <span className="text-2xl font-bold">{stats.callsThisWeek}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Last Week</span>
                    <span className="text-2xl font-bold text-muted-foreground">{stats.callsLastWeek}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {stats.callsThisWeek > stats.callsLastWeek ? (
                      <span className="text-green-600">↗ +{stats.callsThisWeek - stats.callsLastWeek} calls</span>
                    ) : (
                      <span className="text-red-600">↘ {stats.callsThisWeek - stats.callsLastWeek} calls</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Evaluation Trends</CardTitle>
                <CardDescription>
                  Evaluation rate this week vs last week
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">This Week</span>
                    <span className="text-2xl font-bold">{stats.evaluationRateThisWeek}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Last Week</span>
                    <span className="text-2xl font-bold text-muted-foreground">{stats.evaluationRateLastWeek}%</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {stats.evaluationRateThisWeek > stats.evaluationRateLastWeek ? (
                      <span className="text-green-600">↗ +{stats.evaluationRateThisWeek - stats.evaluationRateLastWeek}%</span>
                    ) : (
                      <span className="text-red-600">↘ {stats.evaluationRateThisWeek - stats.evaluationRateLastWeek}%</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Agent Performance Table */}
          <Card>
            <CardHeader>
              <CardTitle>Agent Performance</CardTitle>
              <CardDescription>
                Performance metrics by agent
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Agent</th>
                      <th className="text-right py-2">Calls</th>
                      <th className="text-right py-2">Success Rate</th>
                      <th className="text-right py-2">Avg Duration</th>
                      <th className="text-right py-2">Human Score</th>
                      <th className="text-right py-2">LLM Score</th>
                      <th className="text-right py-2">Evaluated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.agentPerformance.slice(0, 10).map((agent, index) => (
                      <tr key={agent.agent} className="border-b">
                        <td className="py-2 font-medium">{agent.agent}</td>
                        <td className="text-right py-2">{agent.totalCalls}</td>
                        <td className="text-right py-2">
                          <span className={`px-2 py-1 rounded text-xs ${
                            agent.successRate >= 80 ? 'bg-green-100 text-green-800' :
                            agent.successRate >= 60 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {agent.successRate}%
                          </span>
                        </td>
                        <td className="text-right py-2">{Math.round(agent.avgDuration / 60)}m</td>
                        <td className="text-right py-2">
                          {agent.avgHumanScore > 0 ? `${agent.avgHumanScore}%` : 'N/A'}
                        </td>
                        <td className="text-right py-2">
                          {agent.avgLlmScore > 0 ? `${agent.avgLlmScore}%` : 'N/A'}
                        </td>
                        <td className="text-right py-2">
                          <span className={`px-2 py-1 rounded text-xs ${
                            agent.evaluationRate >= 50 ? 'bg-green-100 text-green-800' :
                            agent.evaluationRate >= 25 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {agent.evaluationRate}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Call Type Analysis */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Call Types</CardTitle>
                <CardDescription>
                  Performance by call type
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats.callTypeMetrics.map((type) => (
                    <div key={type.type} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium capitalize">{type.type}</p>
                        <p className="text-sm text-muted-foreground">{type.count} calls</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{type.successRate}% success</p>
                        <p className="text-sm text-muted-foreground">{Math.round(type.avgDuration / 60)}m avg</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Call Outcomes</CardTitle>
                <CardDescription>
                  Distribution of call outcomes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats.outcomeMetrics.map((outcome) => (
                    <div key={outcome.outcome} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {outcome.outcome === 'success' && <CheckCircle className="h-4 w-4 text-green-600" />}
                        {outcome.outcome === 'failure' && <XCircle className="h-4 w-4 text-red-600" />}
                        {outcome.outcome === 'abandoned' && <AlertCircle className="h-4 w-4 text-yellow-600" />}
                        {outcome.outcome === 'unknown' && <AlertCircle className="h-4 w-4 text-gray-600" />}
                        <span className="font-medium capitalize">{outcome.outcome}</span>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{outcome.percentage}%</p>
                        <p className="text-sm text-muted-foreground">{outcome.count} calls</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Time-based Trends */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>
                    {timePeriod === '30days' ? 'Daily Trends' : 
                     timePeriod === '3months' || timePeriod === '6months' ? 'Weekly Trends' : 
                     'Monthly Trends'}
                  </CardTitle>
                  <CardDescription>
                    Call volume and success rate over time
                  </CardDescription>
                </div>
                <div className="relative">
                  <select
                    value={timePeriod}
                    onChange={(e) => {
                      setTimePeriod(e.target.value as '30days' | '3months' | '6months' | '1year')
                      refreshStats()
                    }}
                    className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="30days">Last 30 Days</option>
                    <option value="3months">Last 3 Months</option>
                    <option value="6months">Last 6 Months</option>
                    <option value="1year">Last Year</option>
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-64 overflow-x-auto">
                <div className="flex space-x-1 h-full items-end">
                  {stats.timeBasedMetrics.map((day, index) => {
                    const maxCalls = Math.max(...stats.timeBasedMetrics.map(d => d.calls))
                    const barHeight = maxCalls > 0 ? Math.max(4, (day.calls / maxCalls) * 200) : 4
                    const isWeekOrMonth = timePeriod === '3months' || timePeriod === '6months' || timePeriod === '1year'
                    
                    return (
                      <div key={day.date} className="flex flex-col items-center space-y-1 flex-1">
                        <div 
                          className="bg-blue-500 rounded-t w-full min-h-1"
                          style={{ height: `${barHeight}px` }}
                          title={`${day.date}: ${day.calls} calls, ${day.successRate}% success`}
                        />
                        <div className="text-xs text-muted-foreground text-center">
                          {isWeekOrMonth ? (
                            // For weeks and months, show abbreviated labels
                            timePeriod === '1year' ? 
                              day.date.split(' ')[0] : // Just month name for yearly view
                              `W${index + 1}` // Week number for weekly view
                          ) : (
                            // For daily view, show day number
                            new Date(day.date).getDate()
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
