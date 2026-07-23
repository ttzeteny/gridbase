import { apiClient } from './apiClient'
import { setStoredUser, type StoredUser } from '../utils/tokenStorage'

export interface UserSearchResult {
  id: number
  username: string
  email: string
  avatarUrl?: string | null
  nationality?: string | null
}

export async function searchUsers(q: string): Promise<UserSearchResult[]> {
  return apiClient<UserSearchResult[]>(`/api/users/search?q=${encodeURIComponent(q)}`)
}

export async function updateProfile(data: {
  username: string
  nationality: string
}): Promise<StoredUser> {
  const user = await apiClient<StoredUser>('/api/users/me', {
    method: 'PUT',
    body: {
      username: data.username.trim(),
      nationality: data.nationality,
    },
  })
  setStoredUser(user)
  return user
}

export async function uploadAvatar(file: File): Promise<StoredUser> {
  const form = new FormData()
  form.append('file', file)
  const user = await apiClient<StoredUser>('/api/users/me/avatar', {
    method: 'POST',
    body: form,
  })
  setStoredUser(user)
  return user
}

export async function removeAvatar(): Promise<StoredUser> {
  const user = await apiClient<StoredUser>('/api/users/me/avatar', {
    method: 'DELETE',
  })
  setStoredUser(user)
  return user
}

export async function deleteAccount(): Promise<void> {
  await apiClient<void>('/api/users/me', { method: 'DELETE' })
}
