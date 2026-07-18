import { apiClient } from './apiClient'
import { clearAuth, setStoredUser, setToken, type StoredUser } from '../utils/tokenStorage'

export interface AuthResponse {
  token: string
  user: StoredUser
}

export interface MessageResponse {
  message: string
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

export async function register(payload: RegisterPayload): Promise<MessageResponse> {
  return apiClient<MessageResponse>('/api/auth/register', {
    method: 'POST',
    body: payload,
    auth: false,
  })
}

export async function verifyEmail(token: string): Promise<AuthResponse> {
  const response = await apiClient<AuthResponse>('/api/auth/verify-email', {
    method: 'POST',
    body: { token },
    auth: false,
  })
  setToken(response.token)
  setStoredUser(response.user)
  return response
}

export async function resendVerification(email: string): Promise<MessageResponse> {
  return apiClient<MessageResponse>('/api/auth/resend-verification', {
    method: 'POST',
    body: { email },
    auth: false,
  })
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

export async function forgotPassword(email: string): Promise<MessageResponse> {
  return apiClient<MessageResponse>('/api/auth/forgot-password', {
    method: 'POST',
    body: { email },
    auth: false,
  })
}

export async function resetPassword(token: string, password: string): Promise<MessageResponse> {
  return apiClient<MessageResponse>('/api/auth/reset-password', {
    method: 'POST',
    body: { token, password },
    auth: false,
  })
}

export async function getMe(): Promise<StoredUser> {
  return apiClient<StoredUser>('/api/auth/me')
}

export function logout(): void {
  clearAuth()
}
