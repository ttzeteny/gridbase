import { formatLeagueType } from '../league/leagueConstants'

interface LeagueTypeBadgeProps {
  type: string
  customLabel?: string | null
}

export function LeagueTypeBadge({ type, customLabel }: LeagueTypeBadgeProps) {
  const label = formatLeagueType(type, customLabel)

  return (
    <span className="inline-block rounded-full bg-gb-elevated px-3 py-1 text-[13px] font-medium text-gb-pearl">
      {label}
    </span>
  )
}
