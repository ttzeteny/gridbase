import { Link } from 'react-router-dom'
import { LeagueTypeBadge } from './LeagueTypeBadge'
import type { League } from '../../services/leagueService'

interface LeagueCoverProps {
  league: League
  to?: string
  action?: React.ReactNode
  compact?: boolean
}

export function LeagueCover({ league, to, action, compact = false }: LeagueCoverProps) {
  const title = (
    <h3
      className={`font-display font-semibold uppercase tracking-wide text-gb-text transition group-hover:text-gb-accent ${
        compact ? 'text-xl' : 'text-2xl'
      }`}
    >
      {league.name}
    </h3>
  )

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-sm border border-gb-border bg-gb-surface transition hover:border-gb-accent/50">
      <div className="relative aspect-video w-full overflow-hidden bg-gb-elevated">
        {league.imageUrl ? (
          <img
            src={league.imageUrl}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gb-elevated via-gb-surface to-gb-bg">
            <span className="font-display text-5xl font-bold text-gb-accent/25">
              {league.name[0]?.toUpperCase()}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0 flex-1">
          <LeagueTypeBadge type={league.type} customLabel={league.customTypeLabel} />
          <div className="mt-2">
            {to ? (
              <Link to={to} className="block focus:outline-none">
                {title}
              </Link>
            ) : (
              title
            )}
          </div>
          <p className="mt-1 text-xs text-gb-muted">Organised by {league.ownerUsername}</p>
          {league.description && !compact && (
            <p className="mt-2 line-clamp-2 text-sm text-gb-muted">{league.description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  )
}
