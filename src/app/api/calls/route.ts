/**
 * API route for listing calls
 * Wired to ListCallsController
 */

import { NextRequest } from 'next/server'
import { Container } from '@/server/config/container'

export async function GET(request: NextRequest) {
  const controller = Container.getListCallsController()
  return controller.handleGet(request)
}
