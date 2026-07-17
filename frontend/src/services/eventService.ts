import { apiClient } from './apiClient'

export interface Season {
  id: number
  name: string
  isActive: boolean
  leagueId: number
}

export interface SessionResultEntry {
  id: number
  leagueMemberId: number
  displayName: string
  nationality: string | null
  avatarUrl: string | null
  position: number
  fastestLap: string | null
  interval: string | null
}

export interface SessionInfo {
  id: number
  type: string
  startsAt: string
  sortOrder: number
  hasResults: boolean
  results: SessionResultEntry[]
}

export interface EventDetail {
  id: number
  name: string
  seasonId: number
  leagueId: number
  trackName: string
  trackLocation: string | null
  notes: string | null
  sessions: SessionInfo[]
}

export interface EventCreatePayload {
  name: string
  trackName: string
  trackLocation?: string
  notes?: string
  sessions: { type: string; startsAt: string }[]
}

export interface ResultsPayload {
  entries: {
    leagueMemberId: number
    position: number
    fastestLap?: string
    interval?: string
  }[]
}

export async function getSeasons(leagueId: number): Promise<Season[]> {
  return apiClient<Season[]>(`/api/leagues/${leagueId}/seasons`, { auth: 'optional' })
}

export async function createSeason(
  leagueId: number,
  name: string,
  isActive = true,
): Promise<Season> {
  return apiClient<Season>(`/api/leagues/${leagueId}/seasons`, {
    method: 'POST',
    body: { name, isActive },
  })
}

export async function updateSeason(
  seasonId: number,
  name: string,
  isActive = true,
): Promise<Season> {
  return apiClient<Season>(`/api/seasons/${seasonId}`, {
    method: 'PUT',
    body: { name, isActive },
  })
}

export async function deleteSeason(seasonId: number): Promise<void> {
  await apiClient<void>(`/api/seasons/${seasonId}`, { method: 'DELETE' })
}

export async function getEvents(seasonId: number): Promise<EventDetail[]> {
  return apiClient<EventDetail[]>(`/api/seasons/${seasonId}/events`, { auth: 'optional' })
}

export async function createEvent(
  seasonId: number,
  payload: EventCreatePayload,
): Promise<EventDetail> {
  return apiClient<EventDetail>(`/api/seasons/${seasonId}/events`, {
    method: 'POST',
    body: payload,
  })
}

export async function getEvent(eventId: number): Promise<EventDetail> {
  return apiClient<EventDetail>(`/api/events/${eventId}`, { auth: 'optional' })
}

export interface EventUpdatePayload {
  name: string
  trackName: string
  trackLocation?: string
  notes?: string
}

export async function updateEvent(
  eventId: number,
  payload: EventUpdatePayload,
): Promise<EventDetail> {
  return apiClient<EventDetail>(`/api/events/${eventId}`, { method: 'PUT', body: payload })
}

export async function deleteEvent(eventId: number): Promise<void> {
  await apiClient<void>(`/api/events/${eventId}`, { method: 'DELETE' })
}

export async function addSession(
  eventId: number,
  session: { type: string; startsAt: string },
): Promise<EventDetail> {
  return apiClient<EventDetail>(`/api/events/${eventId}/sessions`, {
    method: 'POST',
    body: session,
  })
}

export async function updateSession(
  sessionId: number,
  session: { type: string; startsAt: string },
): Promise<EventDetail> {
  return apiClient<EventDetail>(`/api/sessions/${sessionId}`, {
    method: 'PUT',
    body: session,
  })
}

export async function deleteSession(sessionId: number): Promise<EventDetail> {
  return apiClient<EventDetail>(`/api/sessions/${sessionId}`, { method: 'DELETE' })
}

export async function uploadSessionResults(
  sessionId: number,
  payload: ResultsPayload,
): Promise<SessionInfo> {
  return apiClient<SessionInfo>(`/api/sessions/${sessionId}/results`, {
    method: 'POST',
    body: payload,
  })
}

export async function deleteSessionResults(sessionId: number): Promise<SessionInfo> {
  return apiClient<SessionInfo>(`/api/sessions/${sessionId}/results`, { method: 'DELETE' })
}
