/**
 * API route for dashboard statistics
 * Wired to GetDashboardStatsController
 */

import { NextRequest } from 'next/server'
import { Container } from '@/server/config/container'

export async function GET(request: NextRequest) {
  const controller = Container.getGetDashboardStatsController()
  return controller.handle(request)
}
