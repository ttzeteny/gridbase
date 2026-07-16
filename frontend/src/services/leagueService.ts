import { apiClient } from './apiClient'

export interface League {
  id: number
  name: string
  description: string | null
  type: string
  isPublic: boolean
  ownerUsername: string
  discordUrl: string | null
  contactEmail: string | null
  joinInstructions: string | null
}

export async function getPublicLeagues(): Promise<League[]> {
  return apiClient<League[]>('/api/leagues', { auth: false })
}

export async function joinLeague(leagueId: number): Promise<string> {
  return apiClient<string>(`/api/leagues/${leagueId}/join`, { method: 'POST' })
}
