import { useEffect, useMemo, useState } from 'react'
import { EditableModule } from '../ui/EditableModule'
import { DriverIdentity } from '../ui/DriverIdentity'
import { ApiError } from '../../services/apiClient'
import { getSeasonStandings, type Season, type StandingEntry } from '../../services/eventService'

interface StandingsModuleProps {
  season: Season
}

export function StandingsModule({ season }: StandingsModuleProps) {
  const [entries, setEntries] = useState<StandingEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    getSeasonStandings(season.id)
      .then((data) => {
        if (!cancelled) setEntries(data.entries)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Could not load standings.')
          setEntries([])
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [season.id])

  const ordered = useMemo(
    () =>
      [...entries].sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points
        if (b.wins !== a.wins) return b.wins - a.wins
        const aBest = a.bestFinish ?? Number.MAX_SAFE_INTEGER
        const bBest = b.bestFinish ?? Number.MAX_SAFE_INTEGER
        if (aBest !== bBest) return aBest - bBest
        return a.displayName.localeCompare(b.displayName)
      }),
    [entries],
  )

  return (
    <EditableModule
      label="Season"
      title={season.name}
      description={!season.isActive ? 'Inactive season' : undefined}
      canEdit={false}
    >
      {() => {
        if (loading) {
          return <p className="text-sm text-gb-muted">Loading standings...</p>
        }
        if (error) {
          return <p className="text-sm text-gb-pearl">{error}</p>
        }
        if (ordered.length === 0) {
          return (
            <p className="text-sm text-gb-muted">
              No race results yet. Standings update when RACE session results are uploaded.
            </p>
          )
        }
        return (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-gb-border text-gb-muted">
                  <th className="pb-2 pr-3 font-medium">Pos</th>
                  <th className="pb-2 pr-3 font-medium">Driver</th>
                  <th className="pb-2 pr-3 text-right font-medium">Pts</th>
                  <th className="pb-2 pr-3 text-right font-medium">Wins</th>
                  <th className="pb-2 pr-3 text-right font-medium">Best</th>
                  <th className="pb-2 text-right font-medium">Races</th>
                </tr>
              </thead>
              <tbody>
                {ordered.map((entry, index) => (
                  <tr key={entry.leagueMemberId} className="border-b border-gb-border/60">
                    <td className="py-2.5 pr-3 tabular-nums text-gb-muted">{index + 1}</td>
                    <td className="py-2.5 pr-3">
                      <DriverIdentity
                        name={entry.displayName}
                        imageUrl={entry.avatarUrl}
                        nationality={entry.nationality}
                        size="sm"
                      />
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums font-medium text-gb-paper">
                      {entry.points}
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums text-gb-text">
                      {entry.wins}
                    </td>
                    <td className="py-2.5 pr-3 text-right tabular-nums text-gb-text">
                      {entry.bestFinish != null ? `P${entry.bestFinish}` : '—'}
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-gb-muted">
                      {entry.racesCounted}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }}
    </EditableModule>
  )
}
