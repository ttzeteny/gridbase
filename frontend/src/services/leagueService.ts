import { apiClient } from './apiClient'

export interface League {
  id: number
  name: string
  description: string | null
  type: string
  customTypeLabel?: string | null
  isPublic: boolean
  ownerUsername: string
  ownerId?: number
  discordUrl: string | null
  contactEmail: string | null
  joinInstructions: string | null
  imageUrl?: string | null
}

export interface LeagueMember {
  id: number
  userId: number | null
  username: string | null
  displayName: string
  nationality: string | null
  avatarUrl: string | null
  status: string
  isAdmin: boolean
  isDriver: boolean
  isGuest: boolean
}

export interface LeagueCreatePayload {
  name: string
  description?: string
  type: string
  customTypeLabel?: string
  isPublic?: boolean
  discordUrl?: string
  contactEmail?: string
  joinInstructions?: string
  ownerIsDriver?: boolean
}

export async function getPublicLeagues(): Promise<League[]> {
  return apiClient<League[]>('/api/leagues', { auth: false })
}

export async function getMyLeagues(): Promise<League[]> {
  return apiClient<League[]>('/api/leagues/mine')
}

export async function getLeague(leagueId: number): Promise<League> {
  return apiClient<League>(`/api/leagues/${leagueId}`, { auth: 'optional' })
}

export async function createLeague(payload: LeagueCreatePayload): Promise<League> {
  return apiClient<League>('/api/leagues', { method: 'POST', body: payload })
}

export async function updateLeague(
  leagueId: number,
  payload: LeagueCreatePayload,
): Promise<League> {
  return apiClient<League>(`/api/leagues/${leagueId}`, { method: 'PUT', body: payload })
}

export async function uploadLeagueImage(leagueId: number, file: File): Promise<League> {
  const form = new FormData()
  form.append('file', file)
  return apiClient<League>(`/api/leagues/${leagueId}/image`, { method: 'POST', body: form })
}

export async function deleteLeague(leagueId: number): Promise<void> {
  await apiClient<void>(`/api/leagues/${leagueId}`, { method: 'DELETE' })
}

export async function removeMember(leagueId: number, membershipId: number): Promise<void> {
  await apiClient<void>(`/api/leagues/${leagueId}/members/${membershipId}`, { method: 'DELETE' })
}

export async function updateMemberDriver(
  leagueId: number,
  membershipId: number,
  isDriver: boolean,
): Promise<LeagueMember> {
  return apiClient<LeagueMember>(`/api/leagues/${leagueId}/members/${membershipId}`, {
    method: 'PATCH',
    body: { isDriver },
  })
}

export async function joinLeague(leagueId: number): Promise<string> {
  return apiClient<string>(`/api/leagues/${leagueId}/join`, { method: 'POST' })
}

export async function getLeagueMembers(leagueId: number): Promise<LeagueMember[]> {
  return apiClient<LeagueMember[]>(`/api/leagues/${leagueId}/members`, { auth: 'optional' })
}

export async function getApplications(leagueId: number): Promise<LeagueMember[]> {
  return apiClient<LeagueMember[]>(`/api/leagues/${leagueId}/applications`)
}

export async function approveApplication(membershipId: number): Promise<string> {
  return apiClient<string>(`/api/leagues/applications/${membershipId}/approve`, { method: 'POST' })
}

export async function rejectApplication(membershipId: number): Promise<string> {
  return apiClient<string>(`/api/leagues/applications/${membershipId}/reject`, { method: 'POST' })
}

export async function inviteUser(leagueId: number, usernameOrEmail: string): Promise<LeagueMember> {
  return apiClient<LeagueMember>(`/api/leagues/${leagueId}/invite`, {
    method: 'POST',
    body: { usernameOrEmail },
  })
}

export async function addGuest(
  leagueId: number,
  displayName: string,
  nationality: string,
): Promise<LeagueMember> {
  return apiClient<LeagueMember>(`/api/leagues/${leagueId}/guests`, {
    method: 'POST',
    body: { displayName, nationality },
  })
}

export interface PointAllocation {
  position: number
  points: number
}

export interface LeagueScoring {
  leagueId: number
  fastestLapBonus: number | null
  allocations: PointAllocation[]
}

export interface LeagueScoringPayload {
  fastestLapBonus?: number | null
  allocations: PointAllocation[]
}

export async function getLeagueScoring(leagueId: number): Promise<LeagueScoring> {
  return apiClient<LeagueScoring>(`/api/leagues/${leagueId}/scoring`, { auth: 'optional' })
}

export async function updateLeagueScoring(
  leagueId: number,
  payload: LeagueScoringPayload,
): Promise<LeagueScoring> {
  return apiClient<LeagueScoring>(`/api/leagues/${leagueId}/scoring`, {
    method: 'PUT',
    body: payload,
  })
}
