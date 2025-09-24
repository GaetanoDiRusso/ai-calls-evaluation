/**
 * API route for deleting all calls
 * Wired to DeleteAllCallsController
 */

import { NextRequest } from 'next/server'
import { Container } from '@/server/config/container'

export async function DELETE(request: NextRequest) {
  const controller = Container.getDeleteAllCallsController()
  return controller.handle(request)
}
