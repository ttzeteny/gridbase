import { apiClient } from './apiClient'

export interface LeagueMessage {
  id: number
  type: string
  status: string
  leagueId: number
  leagueName: string
  fromUserId: number | null
  fromUsername: string
  fromAvatarUrl: string | null
  toUserId: number
  relatedMembershipId: number | null
  createdAt: string
}

export interface UnreadCountResponse {
  count: number
}

export async function getMessages(): Promise<LeagueMessage[]> {
  return apiClient<LeagueMessage[]>('/api/messages')
}

export async function getUnreadCount(): Promise<number> {
  const data = await apiClient<UnreadCountResponse>('/api/messages/unread-count')
  return data.count
}

export async function markMessageRead(messageId: number): Promise<LeagueMessage> {
  return apiClient<LeagueMessage>(`/api/messages/${messageId}/read`, { method: 'POST' })
}

export async function acceptInvite(messageId: number): Promise<LeagueMessage> {
  return apiClient<LeagueMessage>(`/api/messages/${messageId}/accept`, { method: 'POST' })
}

export async function declineInvite(messageId: number): Promise<LeagueMessage> {
  return apiClient<LeagueMessage>(`/api/messages/${messageId}/decline`, { method: 'POST' })
}

export async function dismissMessage(messageId: number): Promise<LeagueMessage> {
  return apiClient<LeagueMessage>(`/api/messages/${messageId}/dismiss`, { method: 'POST' })
}

/** Notifies the navbar to refresh its unread badge immediately. */
export function notifyMessagesChanged() {
  window.dispatchEvent(new Event('messages-changed'))
}
