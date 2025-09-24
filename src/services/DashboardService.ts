/**
 * Dashboard service implementation
 * Handles dashboard-related API calls
 */

import { fetcher } from '@/lib/fetcher'
import { IDashboardService, DashboardResponse, DashboardStats } from './interfaces/IDashboardService'

export class DashboardService implements IDashboardService {
  private baseUrl = '/api/dashboard'

  async getDashboardStats(timePeriod: '30days' | '3months' | '6months' | '1year' = '30days'): Promise<DashboardResponse> {
    try {
      const url = `${this.baseUrl}?timePeriod=${timePeriod}`
      console.log('DashboardService: Fetching dashboard stats from', url)
      
      const response = await fetcher<{ data: DashboardStats }>(url)
      
      console.log('DashboardService: Received response', response)
      
      return {
        success: response.success,
        data: response.data?.data || {} as DashboardStats,
        error: response.error
      }
    } catch (error) {
      console.error('DashboardService: Error fetching dashboard stats', error)
      return {
        success: false,
        data: {} as DashboardStats,
        error: error instanceof Error ? error.message : 'Failed to fetch dashboard stats'
      }
    }
  }
}
