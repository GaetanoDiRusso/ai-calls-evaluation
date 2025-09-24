/**
 * API route for CSV import
 * Wired to ImportCsvController
 */

import { NextRequest } from 'next/server'
import { Container } from '@/server/config/container'

export async function POST(request: NextRequest) {
  const controller = Container.getImportCsvController()
  return controller.handlePost(request)
}
