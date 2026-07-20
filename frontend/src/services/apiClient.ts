import { apiPath } from '../utils/apiBase'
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
  auth?: boolean | 'optional'
}

function handleSessionExpired() {
  clearAuth()
  const loginPath = '/login'
  const params = new URLSearchParams({ reason: 'session' })
  if (window.location.pathname !== loginPath) {
    const from = window.location.pathname + window.location.search
    if (from && from !== loginPath) {
      params.set('from', from)
    }
    window.location.href = `${loginPath}?${params.toString()}`
  }
}

export async function apiClient<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options
  const token = getToken()

  if (auth === true && !token) {
    handleSessionExpired()
    throw new ApiError(401, 'Not authenticated')
  }

  const headers: Record<string, string> = {}
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }

  if ((auth === true || auth === 'optional') && token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(apiPath(path), {
    method,
    headers,
    body: body === undefined || body === null
      ? undefined
      : isFormData
        ? (body as FormData)
        : JSON.stringify(body),
  })

  // Only HTTP 401 means the session is invalid — never logout on 403/400/500.
  if (auth === true && response.status === 401) {
    handleSessionExpired()
    throw new ApiError(401, 'Session expired — please sign in again')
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
