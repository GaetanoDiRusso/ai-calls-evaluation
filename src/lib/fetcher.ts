/**
 * Simple fetch wrapper for API calls
 * TODO/IMPROVEMENTS: Add retry logic, error handling, request/response interceptors
 */

export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  success: boolean
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public response?: Response
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export async function fetcher<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    // Don't set Content-Type for FormData - let the browser set it automatically
    const headers: Record<string, string> = {}
    
    // Only set Content-Type for non-FormData requests
    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json'
    }
    
    const response = await fetch(url, {
      headers: {
        ...headers,
        ...options.headers,
      },
      ...options,
    })

    if (!response.ok) {
      throw new ApiError(
        `HTTP error! status: ${response.status}`,
        response.status,
        response
      )
    }

    const data = await response.json()
    return { data, success: true }
  } catch (error) {
    if (error instanceof ApiError) {
      return { error: error.message, success: false }
    }
    return { error: 'An unexpected error occurred', success: false }
  }
}
