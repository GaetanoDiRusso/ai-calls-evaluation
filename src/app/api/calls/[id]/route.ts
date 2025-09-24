/**
 * API route for individual call operations
 * Handles GET, PATCH, DELETE operations for a specific call
 * Uses clean architecture with controllers and use cases
 */

import { NextRequest, NextResponse } from 'next/server'
import { Container } from '@/server/config/container'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const controller = Container.getGetCallController()
  return await controller.handle(request, params.id)
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const controller = Container.getUpdateCallController()
  return await controller.handle(request, params.id)
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const controller = Container.getDeleteCallController()
  return await controller.handle(request, params.id)
}
