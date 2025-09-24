/**
 * Domain-specific error types
 */

export abstract class DomainError extends Error {
  abstract readonly code: string
  abstract readonly statusCode: number

  constructor(message: string, public readonly details?: any) {
    super(message)
    this.name = this.constructor.name
  }
}

export class ValidationError extends DomainError {
  readonly code = 'VALIDATION_ERROR'
  readonly statusCode = 400
}

export class NotFoundError extends DomainError {
  readonly code = 'NOT_FOUND'
  readonly statusCode = 404
}

export class ConflictError extends DomainError {
  readonly code = 'CONFLICT'
  readonly statusCode = 409
}

export class ExternalServiceError extends DomainError {
  readonly code = 'EXTERNAL_SERVICE_ERROR'
  readonly statusCode = 502
}

export class LlmServiceError extends ExternalServiceError {
  readonly code = 'EXTERNAL_SERVICE_ERROR'
  
  constructor(message: string, details?: any) {
    super(message, details)
    this.name = 'LlmServiceError'
  }
}
