import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageShell } from '../components/ui/PageShell'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TypeFilter } from '../components/ui/TypeFilter'
import { LeagueCover } from '../components/ui/LeagueCover'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../services/apiClient'
import { getPublicLeagues, joinLeague, type League } from '../services/leagueService'
import { notifyMessagesChanged } from '../services/messageService'

type JoinFeedback = { type: 'success' | 'error'; message: string }

export function LeaguesPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [leagues, setLeagues] = useState<League[]>([])
  const [filter, setFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [joiningId, setJoiningId] = useState<number | null>(null)
  const [joinFeedback, setJoinFeedback] = useState<Record<number, JoinFeedback>>({})

  useEffect(() => {
    getPublicLeagues()
      .then(setLeagues)
      .catch(() => setError('Could not load leagues. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leagues.filter((l) => {
      if (filter !== 'ALL' && l.type !== filter) return false
      if (q && !l.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [leagues, filter, search])

  async function handleJoin(leagueId: number) {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/leagues' } })
      return
    }
    if (joiningId !== null) return
    setJoiningId(leagueId)
    setJoinFeedback((prev) => {
      const next = { ...prev }
      delete next[leagueId]
      return next
    })
    try {
      await joinLeague(leagueId)
      setJoinFeedback((prev) => ({
        ...prev,
        [leagueId]: { type: 'success', message: 'Application sent' },
      }))
      notifyMessagesChanged()
    } catch (err) {
      setJoinFeedback((prev) => ({
        ...prev,
        [leagueId]: {
          type: 'error',
          message: err instanceof ApiError ? err.message : 'Could not send request.',
        },
      }))
    } finally {
      setJoiningId(null)
    }
  }

  return (
    <PageShell wide>
      <SectionHeader
        label="Discover"
        title="Public leagues"
        description="Open grids looking for drivers."
        action={
          isAuthenticated ? (
            <Link to="/leagues/new" className="btn-primary">
              Create league
            </Link>
          ) : undefined
        }
      />

      <div className="mb-6">
        <label className="mb-1.5 block text-sm text-gb-muted" htmlFor="league-search">
          Search by name
        </label>
        <input
          id="league-search"
          className="input-field max-w-md"
          placeholder="League name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <TypeFilter value={filter} onChange={setFilter} />

      {loading && <p className="mt-10 text-sm text-gb-muted">Loading leagues...</p>}
      {error && (
        <div className="mt-10 rounded-[14px] bg-gb-signal/10 px-4 py-3 text-sm text-gb-pearl">
          {error}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="mt-10 rounded-[14px] bg-gb-surface px-5 py-12 text-center">
          <p className="text-gb-muted">No leagues match your filters.</p>
          {isAuthenticated && (
            <Link to="/leagues/new" className="mt-3 inline-block text-link">
              Create the first one
            </Link>
          )}
        </div>
      )}

      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((league) => {
          const feedback = joinFeedback[league.id]
          const isJoining = joiningId === league.id
          return (
            <li key={league.id}>
              <LeagueCover
                league={league}
                to={`/leagues/${league.id}`}
                action={
                  <button
                    type="button"
                    onClick={() => handleJoin(league.id)}
                    disabled={isJoining || joiningId !== null}
                    className="btn-secondary w-full opacity-100"
                  >
                    {isJoining
                      ? 'Sending...'
                      : isAuthenticated
                        ? 'Apply'
                        : 'Log in'}
                  </button>
                }
              />
              {feedback && (
                <p
                  className={`mt-2 text-sm ${
                    feedback.type === 'success' ? 'text-gb-pearl' : 'text-gb-signal'
                  }`}
                >
                  {feedback.message}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </PageShell>
  )
}
