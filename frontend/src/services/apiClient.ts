import { clearAuth, getToken } from '../utils/tokenStorage'

export class ApiError extends Error {
  status: number
  errors?: Record<string, string>

  constructor(status: number, message: string, errors?: Record<string, string>) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

interface RequestOptions {
  method?: string
  body?: unknown
  auth?: boolean
}

function handleSessionExpired() {
  clearAuth()
  if (window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}

export async function apiClient<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options

  if (auth && !getToken()) {
    handleSessionExpired()
    throw new ApiError(401, 'Not authenticated')
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (auth) {
    headers.Authorization = `Bearer ${getToken()}`
  }

  const response = await fetch(path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (auth && (response.status === 401 || response.status === 403)) {
    handleSessionExpired()
    throw new ApiError(response.status, 'Session expired')
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message ?? 'Request failed',
      data?.errors,
    )
  }

  return data as T
}
