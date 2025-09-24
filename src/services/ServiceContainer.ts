/**
 * Frontend Service Container
 * Manages service instances for the frontend
 */

import { ICallsService } from './interfaces/ICallsService'
import { CallsService } from './CallsService'
import { IDashboardService } from './interfaces/IDashboardService'
import { DashboardService } from './DashboardService'

// Singleton instances
let callsService: ICallsService | null = null
let dashboardService: IDashboardService | null = null

export class ServiceContainer {
  static getCallsService(): ICallsService {
    if (!callsService) {
      callsService = new CallsService()
    }
    return callsService
  }

  static getDashboardService(): IDashboardService {
    if (!dashboardService) {
      dashboardService = new DashboardService()
    }
    return dashboardService
  }

  // Reset all instances (useful for testing)
  static reset(): void {
    callsService = null
    dashboardService = null
  }
}
