import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageShell } from '../components/ui/PageShell'
import { SectionHeader } from '../components/ui/SectionHeader'
import { LeagueCover } from '../components/ui/LeagueCover'
import { getMyLeagues, type League } from '../services/leagueService'
import { ApiError } from '../services/apiClient'

export function DashboardPage() {
  const [leagues, setLeagues] = useState<League[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getMyLeagues()
      .then(setLeagues)
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Could not load your leagues.'),
      )
      .finally(() => setLoading(false))
  }, [])

  return (
    <PageShell wide>
      <SectionHeader
        label="Paddock"
        title="Dashboard"
        description="Leagues you own or race in."
        action={
          <div className="flex flex-wrap gap-3">
            <Link to="/leagues/new" className="btn-primary">
              Create league
            </Link>
            <Link to="/leagues" className="btn-secondary">
              Discover
            </Link>
          </div>
        }
      />

      {loading && <p className="text-sm text-gb-muted">Loading...</p>}
      {error && (
        <div className="rounded-sm border border-gb-signal/40 bg-gb-signal/10 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && leagues.length === 0 && (
        <div className="border border-dashed border-gb-border px-5 py-12 text-center">
          <p className="text-gb-muted">You are not in any leagues yet.</p>
          <p className="mt-2 text-sm text-gb-muted">
            Create one or discover public leagues to apply.
          </p>
        </div>
      )}

      <ul className="mt-2 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {leagues.map((league) => (
          <li key={league.id}>
            <LeagueCover league={league} to={`/leagues/${league.id}`} compact />
          </li>
        ))}
      </ul>
    </PageShell>
  )
}
