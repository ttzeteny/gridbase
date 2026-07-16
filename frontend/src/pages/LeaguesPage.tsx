import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { LeagueTypeBadge } from '../components/ui/LeagueTypeBadge'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../services/apiClient'
import { getPublicLeagues, joinLeague, type League } from '../services/leagueService'

type JoinFeedback = { type: 'success' | 'error'; message: string }

export function LeaguesPage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [leagues, setLeagues] = useState<League[]>([])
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
      const message = await joinLeague(leagueId)
      setJoinFeedback((prev) => ({
        ...prev,
        [leagueId]: { type: 'success', message },
      }))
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
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 px-5 py-12">
        <div className="mx-auto max-w-5xl">
          <div>
            <h1 className="text-2xl font-semibold text-gb-text">Public leagues</h1>
            <p className="mt-1 text-sm text-gb-muted">
              Sim leagues, karting groups, and track day communities open to new members.
            </p>
          </div>

          {loading && (
            <p className="mt-10 text-sm text-gb-muted">Loading leagues...</p>
          )}

          {error && (
            <div className="mt-10 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {!loading && !error && leagues.length === 0 && (
            <div className="mt-10 card text-center">
              <p className="text-gb-muted">No public leagues yet.</p>
              <p className="mt-2 text-sm text-gb-muted">
                {isAuthenticated ? (
                  <>Check back soon — league creation is coming in the next release.</>
                ) : (
                  <>
                    <Link to="/register" className="text-gb-accent hover:text-gb-accent-hover">
                      Sign up
                    </Link>{' '}
                    to be ready when groups go live.
                  </>
                )}
              </p>
            </div>
          )}

          <ul className="mt-8 space-y-3">
            {leagues.map((league) => {
              const feedback = joinFeedback[league.id]
              const isJoining = joiningId === league.id

              return (
                <li key={league.id} className="card flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-medium text-gb-text">{league.name}</h2>
                      <LeagueTypeBadge type={league.type} />
                    </div>
                    {league.description && (
                      <p className="mt-2 text-sm leading-relaxed text-gb-muted">
                        {league.description}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-gb-muted">
                      Organiser: {league.ownerUsername}
                    </p>
                    {feedback && (
                      <p
                        className={`mt-3 text-sm ${
                          feedback.type === 'success' ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {feedback.message}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleJoin(league.id)}
                    disabled={isJoining || joiningId !== null}
                    className="btn-secondary shrink-0 disabled:opacity-50"
                  >
                    {isJoining
                      ? 'Sending...'
                      : isAuthenticated
                        ? 'Apply to join'
                        : 'Log in to apply'}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </main>

      <Footer />
    </div>
  )
}
