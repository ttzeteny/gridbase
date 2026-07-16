import { apiClient } from './apiClient'
import { clearAuth, setStoredUser, setToken, type StoredUser } from '../utils/tokenStorage'

export interface AuthResponse {
  token: string
  user: StoredUser
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
}

export interface LoginPayload {
  email: string
  password: string
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const response = await apiClient<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: payload,
    auth: false,
  })
  setToken(response.token)
  setStoredUser(response.user)
  return response
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const response = await apiClient<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: payload,
    auth: false,
  })
  setToken(response.token)
  setStoredUser(response.user)
  return response
}

export async function getMe(): Promise<StoredUser> {
  return apiClient<StoredUser>('/api/auth/me')
}

export function logout(): void {
  clearAuth()
}
