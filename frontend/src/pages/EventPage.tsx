import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageShell } from '../components/ui/PageShell'
import { DriverIdentity } from '../components/ui/DriverIdentity'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/ui/Toast'
import { useConfirm } from '../components/ui/ConfirmDialog'
import { ApiError } from '../services/apiClient'
import {
  deleteSessionResults,
  getEvent,
  uploadSessionResults,
  type EventDetail,
  type SessionInfo,
} from '../services/eventService'
import { getLeagueMembers, type LeagueMember } from '../services/leagueService'

type DraftRow = {
  leagueMemberId: number
  position: number
  fastestLap: string
  interval: string
}

export function EventPage() {
  const { eventId } = useParams()
  const id = Number(eventId)
  const { user, isAuthenticated } = useAuth()
  const { toast } = useToast()
  const confirm = useConfirm()

  const [event, setEvent] = useState<EventDetail | null>(null)
  const [members, setMembers] = useState<LeagueMember[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploadingSessionId, setUploadingSessionId] = useState<number | null>(null)
  const [draft, setDraft] = useState<DraftRow[]>([])
  const [feedback, setFeedback] = useState<string | null>(null)

  const isAdmin = useMemo(() => {
    if (!user || !event) return false
    if (members.some((m) => m.userId === user.id && m.isAdmin && m.status === 'APPROVED')) {
      return true
    }
    return false
  }, [user, members, event])

  async function reload() {
    const eventData = await getEvent(id)
    setEvent(eventData)
    setMembers(await getLeagueMembers(eventData.leagueId))
  }

  useEffect(() => {
    if (!Number.isFinite(id)) {
      setError('Invalid event')
      setLoading(false)
      return
    }
    reload()
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Could not load event.'),
      )
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  function openUploadForm(session: SessionInfo) {
    setUploadingSessionId(session.id)
    setFeedback(null)
    const sorted = [...members]
      .filter((m) => m.isDriver)
      .sort((a, b) => a.displayName.localeCompare(b.displayName))
    setDraft(
      sorted.map((m, index) => ({
        leagueMemberId: m.id,
        position: index + 1,
        fastestLap: '',
        interval: '',
      })),
    )
  }

  function updateDraft(index: number, patch: Partial<DraftRow>) {
    setDraft((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  }

  async function submitResults(e: FormEvent) {
    e.preventDefault()
    if (uploadingSessionId === null) return
    try {
      await uploadSessionResults(uploadingSessionId, {
        entries: draft.map((row) => ({
          leagueMemberId: row.leagueMemberId,
          position: Number(row.position),
          fastestLap: row.fastestLap || undefined,
          interval: row.interval || undefined,
        })),
      })
      setFeedback('Results uploaded.')
      setUploadingSessionId(null)
      await reload()
    } catch (err) {
      setFeedback(err instanceof ApiError ? err.message : 'Upload failed.')
    }
  }

  async function handleDeleteResults(session: SessionInfo) {
    const ok = await confirm({
      title: 'Delete results?',
      message: `The recorded results for this ${session.type.toLowerCase()} session will be permanently deleted.`,
      confirmLabel: 'Delete results',
      destructive: true,
    })
    if (!ok) return
    try {
      await deleteSessionResults(session.id)
      toast('Results deleted.', 'success')
      if (uploadingSessionId === session.id) setUploadingSessionId(null)
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not delete results.', 'error')
    }
  }

  function formatSessionType(type: string) {
    return type.charAt(0) + type.slice(1).toLowerCase()
  }

  return (
    <PageShell wide>
      {loading && <p className="text-sm text-gb-muted">Loading...</p>}
      {error && (
        <div className="rounded-sm border border-gb-signal/40 bg-gb-signal/10 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {event && (
        <>
          <Link
            to={`/leagues/${event.leagueId}`}
            className="font-display text-sm font-semibold uppercase tracking-wider text-gb-accent hover:text-gb-accent-hover"
          >
            ← League
          </Link>
          <p className="section-label mt-6">Event</p>
          <h1 className="font-display text-4xl font-bold uppercase tracking-wide text-gb-text sm:text-5xl">
            {event.name}
          </h1>
          <p className="mt-2 text-sm text-gb-muted">
            {event.trackName}
            {event.trackLocation ? ` · ${event.trackLocation}` : ''}
          </p>
          {event.notes && <p className="mt-3 text-sm text-gb-muted">{event.notes}</p>}
          {feedback && <p className="mt-4 text-sm text-gb-accent">{feedback}</p>}

          <div className="mt-10 space-y-6">
            {event.sessions.map((session) => (
              <section key={session.id} className="border border-gb-border bg-gb-surface">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gb-border px-5 py-4">
                  <div>
                    <h2 className="font-display text-2xl font-semibold uppercase tracking-wide text-gb-text">
                      {formatSessionType(session.type)}
                    </h2>
                    <p className="mt-1 text-xs text-gb-muted">
                      {new Date(session.startsAt).toLocaleString()}
                    </p>
                  </div>
                  {isAuthenticated && isAdmin && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => openUploadForm(session)}
                      >
                        {session.hasResults ? 'Replace results' : 'Upload results'}
                      </button>
                      {session.hasResults && (
                        <button
                          type="button"
                          className="btn-danger-outline"
                          onClick={() => handleDeleteResults(session)}
                        >
                          Delete results
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {session.hasResults && session.results.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-gb-border bg-gb-elevated font-display text-xs uppercase tracking-wider text-gb-muted">
                          <th className="px-5 py-2.5 font-semibold">Pos</th>
                          <th className="px-5 py-2.5 font-semibold">Driver</th>
                          <th className="px-5 py-2.5 font-semibold">Fastest</th>
                          <th className="px-5 py-2.5 font-semibold">Interval</th>
                        </tr>
                      </thead>
                      <tbody>
                        {session.results.map((row) => (
                          <tr key={row.id} className="border-b border-gb-border/80">
                            <td className="px-5 py-3 font-display text-lg font-bold text-gb-accent">
                              {row.position}
                            </td>
                            <td className="px-5 py-3">
                              <DriverIdentity
                                name={row.displayName}
                                imageUrl={row.avatarUrl}
                                nationality={row.nationality}
                              />
                            </td>
                            <td className="px-5 py-3 font-mono text-gb-muted">
                              {row.fastestLap || '—'}
                            </td>
                            <td className="px-5 py-3 font-mono text-gb-muted">
                              {row.position === 1 ? '—' : row.interval || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {!session.hasResults && (
                  <p className="px-5 py-6 text-sm text-gb-muted">No results uploaded yet.</p>
                )}

                {uploadingSessionId === session.id && (
                  <form
                    onSubmit={submitResults}
                    className="space-y-3 border-t border-gb-border px-5 py-5"
                  >
                    <p className="text-sm text-gb-muted">
                      Rank drivers, enter fastest lap, optional interval vs P1.
                    </p>
                    {draft.map((row, index) => {
                      const member = members.find((m) => m.id === row.leagueMemberId)
                      return (
                        <div
                          key={row.leagueMemberId}
                          className="grid gap-2 sm:grid-cols-[4rem_1fr_8rem_8rem] sm:items-center"
                        >
                          <input
                            type="number"
                            min={1}
                            className="input-field"
                            value={row.position}
                            onChange={(e) =>
                              updateDraft(index, { position: Number(e.target.value) })
                            }
                            required
                          />
                          <DriverIdentity
                            name={member?.displayName ?? '?'}
                            imageUrl={member?.avatarUrl}
                            nationality={member?.nationality}
                          />
                          <input
                            className="input-field"
                            placeholder="1:23.456"
                            value={row.fastestLap}
                            onChange={(e) =>
                              updateDraft(index, { fastestLap: e.target.value })
                            }
                          />
                          <input
                            className="input-field"
                            placeholder={row.position === 1 ? '—' : '+0.500'}
                            value={row.interval}
                            onChange={(e) =>
                              updateDraft(index, { interval: e.target.value })
                            }
                            disabled={row.position === 1}
                          />
                        </div>
                      )
                    })}
                    <div className="flex gap-3">
                      <button type="submit" className="btn-primary">
                        Save results
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setUploadingSessionId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </section>
            ))}
          </div>
        </>
      )}
    </PageShell>
  )
}
