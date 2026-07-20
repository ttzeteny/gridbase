import { Link } from 'react-router-dom'
import { assetUrl } from '../../utils/apiBase'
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
      className={`font-medium tracking-tight text-gb-paper transition group-hover:text-gb-pearl ${
        compact ? 'text-xl' : 'text-2xl'
      }`}
    >
      {league.name}
    </h3>
  )

  const coverUrl = assetUrl(league.imageUrl)

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-[14px] bg-gb-surface transition hover:bg-gb-elevated">
      <div className="relative aspect-video w-full overflow-hidden bg-gb-elevated">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gb-elevated">
            <span className="text-5xl font-medium text-gb-stone">
              {league.name[0]?.toUpperCase()}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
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
          <p className="mt-1 text-xs text-gb-stone">Organised by {league.ownerUsername}</p>
          {league.description && !compact && (
            <p className="mt-2 line-clamp-2 text-sm text-gb-muted">{league.description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  )
}
