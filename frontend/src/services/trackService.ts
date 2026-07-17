import { apiClient } from './apiClient'

export interface TrackInfo {
  id: number
  name: string
  location: string | null
  lengthInMeters: number | null
  platform: string | null
  isCatalog: boolean
}

export async function searchTracks(q = '', platform?: string): Promise<TrackInfo[]> {
  const params = new URLSearchParams()
  if (q.trim()) params.set('q', q.trim())
  if (platform) params.set('platform', platform)
  const qs = params.toString()
  return apiClient<TrackInfo[]>(`/api/tracks${qs ? `?${qs}` : ''}`, { auth: 'optional' })
}
