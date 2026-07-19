/** Types offered in create/edit UI (excludes legacy SIMULATOR). */
export const LEAGUE_TYPES = [
  { value: 'ACC', label: 'ACC' },
  { value: 'AC', label: 'AC' },
  { value: 'AC_EVO', label: 'AC Evo' },
  { value: 'IRACING', label: 'iRacing' },
  { value: 'LMU', label: 'LMU' },
  { value: 'GT7', label: 'GT7' },
  { value: 'F1_25', label: 'F1 25' },
  { value: 'F1_26', label: 'F1 26' },
  { value: 'KARTING', label: 'Karting' },
  { value: 'TRACKDAY', label: 'Track day' },
  { value: 'CUSTOM', label: 'Custom' },
] as const

/** Discover filter chips: All + create types (Custom filters by type=CUSTOM only). */
export const DISCOVER_TYPE_FILTERS = [
  { value: 'ALL', label: 'All' },
  ...LEAGUE_TYPES,
] as const

export const CUSTOM_TYPE_DISCLAIMER =
  'Custom tags cannot be filtered by name on Discover. Choosing the Custom filter shows all custom-tagged leagues.'

const ALL_TYPE_LABELS: Record<string, string> = {
  SIMULATOR: 'Simulator',
  ...Object.fromEntries(LEAGUE_TYPES.map((t) => [t.value, t.label])),
}

export function formatLeagueType(type: string, customLabel?: string | null): string {
  if (type === 'CUSTOM' && customLabel?.trim()) {
    return customLabel.trim()
  }
  return ALL_TYPE_LABELS[type] ?? type
}

export const SESSION_TYPES = [
  { value: 'PRACTICE', label: 'Practice' },
  { value: 'QUALIFYING', label: 'Qualifying' },
  { value: 'RACE', label: 'Race' },
]

/** datetime-local inputs give "YYYY-MM-DDTHH:mm"; the API expects seconds. */
export function toApiDateTime(value: string): string {
  if (!value) return value
  return value.length === 16 ? `${value}:00` : value
}

/** Trim an ISO timestamp down to what a datetime-local input accepts. */
export function toInputDateTime(iso: string | null | undefined): string {
  if (!iso) return ''
  return iso.slice(0, 16)
}

export function formatSessionType(type: string): string {
  return SESSION_TYPES.find((t) => t.value === type)?.label ?? type
}

export function formatSessionLength(
  durationMinutes: number | null | undefined,
  lapCount: number | null | undefined,
): string | null {
  if (lapCount != null && lapCount > 0) {
    return `${lapCount} lap${lapCount === 1 ? '' : 's'}`
  }
  if (durationMinutes != null && durationMinutes > 0) {
    return `${durationMinutes} min`
  }
  return null
}

export function formatSessionTime(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}
