import { formatLeagueType } from '../league/leagueConstants'

interface LeagueTypeBadgeProps {
  type: string
  customLabel?: string | null
}

export function LeagueTypeBadge({ type, customLabel }: LeagueTypeBadgeProps) {
  const label = formatLeagueType(type, customLabel)

  return (
    <span className="inline-block border border-gb-accent/40 bg-gb-accent/10 px-2 py-0.5 font-display text-xs font-semibold uppercase tracking-wider text-gb-accent">
      {label}
    </span>
  )
}
