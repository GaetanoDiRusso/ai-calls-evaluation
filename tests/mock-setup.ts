/**
 * Mock setup for E2E tests
 * This file provides utilities to mock the database/repository layer
 */

import { Page } from '@playwright/test'

// Mock data for testing
export const mockCalls = [
  {
    id: '1',
    callId: 'TEST001',
    agent: 'John Doe',
    type: 'inbound',
    environment: 'production',
    callStartTime: '2024-01-01T10:00:00Z',
    durationSec: 120,
    audioUrl: null,
    outcome: 'success',
    qaScoreHuman: 8.5,
    qaNotesHuman: 'Good performance',
    qaScoreLlm: 0.85,
    qaNotesLlm: 'AI evaluation notes',
    evaluationDate: '2024-01-01T12:00:00Z',
    summaryText: 'This is a test call summary',
    transcriptText: null,
    endedReason: 'customer-ended-call',
    customerPhone: '555-1234',
    customerName: 'Jane Smith',
    insurance: 'Blue Cross',
    dob: '1990-01-01',
    callReason: 'New Client',
    callEndedTime: '2024-01-01T10:02:00Z',
    metadata: null,
    createdAt: '2024-01-01T10:00:00Z',
    updatedAt: '2024-01-01T12:00:00Z'
  },
  {
    id: '2',
    callId: 'TEST002',
    agent: 'Jane Smith',
    type: 'inbound',
    environment: 'production',
    callStartTime: '2024-01-01T11:00:00Z',
    durationSec: 180,
    audioUrl: null,
    outcome: 'success',
    qaScoreHuman: null,
    qaNotesHuman: null,
    qaScoreLlm: null,
    qaNotesLlm: null,
    evaluationDate: null,
    summaryText: 'Another test call summary',
    transcriptText: null,
    endedReason: 'assistant-forwarded-call',
    customerPhone: '555-5678',
    customerName: 'Bob Johnson',
    insurance: 'Medicare',
    dob: '1985-05-15',
    callReason: 'Follow-up',
    callEndedTime: '2024-01-01T11:03:00Z',
    metadata: null,
    createdAt: '2024-01-01T11:00:00Z',
    updatedAt: '2024-01-01T11:00:00Z'
  }
]

export const mockStats = {
  totalCalls: 2,
  successRate: 100,
  uniqueAgents: 2,
  evaluationRate: 50,
  humanEvaluatedCalls: 1,
  llmEvaluatedCalls: 1,
  avgHumanScore: 85,
  avgLlmScore: 85,
  avgDuration: '2m 30s',
  callsThisWeek: 2,
  callsLastWeek: 0,
  evaluationRateThisWeek: 50,
  evaluationRateLastWeek: 0,
  agentPerformance: [
    {
      agent: 'John Doe',
      totalCalls: 1,
      successRate: 100,
      avgDuration: 120,
      avgHumanScore: 85,
      avgLlmScore: 85,
      evaluationRate: 100
    },
    {
      agent: 'Jane Smith',
      totalCalls: 1,
      successRate: 100,
      avgDuration: 180,
      avgHumanScore: 0,
      avgLlmScore: 0,
      evaluationRate: 0
    }
  ],
  callTypeMetrics: [
    {
      type: 'inbound',
      count: 2,
      successRate: 100,
      avgDuration: 150
    }
  ],
  outcomeMetrics: [
    {
      outcome: 'success',
      count: 2,
      percentage: 100
    }
  ],
  timeBasedMetrics: [
    {
      date: '2024-01-01',
      calls: 2,
      successRate: 100
    }
  ]
}

/**
 * Setup mock API routes for testing
 */
export async function setupMockRoutes(page: Page) {
  // Mock the calls API endpoints
  await page.route('**/api/calls**', async (route) => {
    const url = new URL(route.request().url())
    const method = route.request().method()

    if (method === 'GET') {
      // Return mock calls data
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            calls: mockCalls,
            total: mockCalls.length,
            hasMore: false
          }
        })
      })
    } else if (method === 'POST' && url.pathname === '/api/calls/import') {
      // Mock CSV import
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            inserted: 2,
            updated: 0,
            skipped: 0,
            llmEvaluated: 0,
            errors: [],
            warnings: []
          }
        })
      })
    } else if (method === 'PUT') {
      // Mock call update
      const callId = url.pathname.split('/').pop()
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            call: { ...mockCalls[0], id: callId }
          }
        })
      })
    } else if (method === 'DELETE') {
      // Mock call deletion
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true
        })
      })
    }
  })

  // Mock the dashboard API endpoint
  await page.route('**/api/dashboard**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data: mockStats
      })
    })
  })

  // Mock LLM evaluation endpoint
  await page.route('**/api/calls/*/evaluate-llm**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        data: {
          qaScoreLlm: 0.85,
          qaNotesLlm: 'AI evaluation completed'
        }
      })
    })
  })
}

/**
 * Verify that API calls were made with expected data
 */
export function createApiCallVerifier(page: Page) {
  const apiCalls: any[] = []

  // Intercept all API calls to track them
  page.on('request', (request) => {
    if (request.url().includes('/api/')) {
      apiCalls.push({
        url: request.url(),
        method: request.method(),
        headers: request.headers(),
        postData: request.postData()
      })
    }
  })

  return {
    getApiCalls: () => apiCalls,
    getCallsByEndpoint: (endpoint: string) => 
      apiCalls.filter(call => call.url.includes(endpoint)),
    getCallsByMethod: (method: string) => 
      apiCalls.filter(call => call.method === method),
    clearCalls: () => apiCalls.length = 0
  }
}
