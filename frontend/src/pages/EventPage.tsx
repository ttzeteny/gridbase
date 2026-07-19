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
import {
  getLeagueMembers,
  getLeagueScoring,
  type LeagueMember,
  type PointAllocation,
} from '../services/leagueService'
import { formatSessionLength, formatSessionType } from '../components/league/leagueConstants'

type DraftRow = {
  position: number
  leagueMemberId: number | null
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
  const [allocations, setAllocations] = useState<PointAllocation[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [uploadingSessionId, setUploadingSessionId] = useState<number | null>(null)
  const [draft, setDraft] = useState<DraftRow[]>([])
  const [feedback, setFeedback] = useState<string | null>(null)

  const drivers = useMemo(
    () =>
      members
        .filter((m) => m.isDriver && m.status === 'APPROVED')
        .sort((a, b) => a.displayName.localeCompare(b.displayName)),
    [members],
  )

  const pointsByPosition = useMemo(() => {
    const map = new Map<number, number>()
    for (const a of allocations) map.set(a.position, a.points)
    return map
  }, [allocations])

  const isAdmin = useMemo(() => {
    if (!user || !event) return false
    if (members.some((m) => m.userId === user.id && m.isAdmin && m.status === 'APPROVED')) {
      return true
    }
    return false
  }, [user, members, event])

  function pointsForPosition(position: number): string {
    if (!pointsByPosition.has(position)) return '—'
    return String(pointsByPosition.get(position))
  }

  async function reload() {
    const eventData = await getEvent(id)
    setEvent(eventData)
    const [memberData, scoring] = await Promise.all([
      getLeagueMembers(eventData.leagueId),
      getLeagueScoring(eventData.leagueId),
    ])
    setMembers(memberData)
    setAllocations(scoring.allocations)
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

    if (session.hasResults && session.results.length > 0) {
      const sorted = [...session.results].sort((a, b) => a.position - b.position)
      setDraft(
        sorted.map((row) => ({
          position: row.position,
          leagueMemberId: row.leagueMemberId,
          fastestLap: row.fastestLap ?? '',
          interval: row.interval ?? '',
        })),
      )
      return
    }

    const n = Math.max(drivers.length, 1)
    setDraft(
      Array.from({ length: n }, (_, i) => ({
        position: i + 1,
        leagueMemberId: null,
        fastestLap: '',
        interval: '',
      })),
    )
  }

  function updateDraft(index: number, patch: Partial<DraftRow>) {
    setDraft((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)))
  }

  function addPlaceRow() {
    setDraft((prev) => [
      ...prev,
      {
        position: prev.length === 0 ? 1 : Math.max(...prev.map((r) => r.position)) + 1,
        leagueMemberId: null,
        fastestLap: '',
        interval: '',
      },
    ])
  }

  function removePlaceRow(index: number) {
    setDraft((prev) => {
      const next = prev.filter((_, i) => i !== index)
      return next.map((row, i) => ({ ...row, position: i + 1 }))
    })
  }

  function availableDriversForRow(index: number): LeagueMember[] {
    const selectedElsewhere = new Set(
      draft
        .filter((_, i) => i !== index)
        .map((r) => r.leagueMemberId)
        .filter((id): id is number => id != null),
    )
    return drivers.filter(
      (d) => !selectedElsewhere.has(d.id) || draft[index]?.leagueMemberId === d.id,
    )
  }

  async function submitResults(e: FormEvent) {
    e.preventDefault()
    if (uploadingSessionId === null) return

    const filled = draft.filter((row) => row.leagueMemberId != null)
    if (filled.length === 0) {
      setFeedback('Select at least one driver.')
      return
    }
    const ids = filled.map((r) => r.leagueMemberId)
    if (new Set(ids).size !== ids.length) {
      setFeedback('Each driver can only appear once.')
      return
    }

    try {
      await uploadSessionResults(uploadingSessionId, {
        entries: filled.map((row) => ({
          leagueMemberId: row.leagueMemberId as number,
          position: row.position,
          fastestLap: row.fastestLap || undefined,
          interval: row.position === 1 ? undefined : row.interval || undefined,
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

  return (
    <PageShell wide>
      {loading && <p className="text-sm text-gb-muted">Loading...</p>}
      {error && (
        <div className="rounded-[14px] bg-gb-signal/10 px-4 py-3 text-sm text-gb-pearl">
          {error}
        </div>
      )}

      {event && (
        <>
          <Link to={`/leagues/${event.leagueId}`} className="text-sm text-link">
            ← League
          </Link>
          <p className="section-label mt-6">Event</p>
          <h1 className="mt-2 text-[36px] font-medium leading-[1.13] tracking-[-0.01em] text-gb-paper sm:text-[48px] sm:leading-[1]">
            {event.name}
          </h1>
          <p className="mt-2 text-sm text-gb-muted">
            {event.trackName}
            {event.trackLocation ? ` · ${event.trackLocation}` : ''}
          </p>
          {event.notes && <p className="mt-3 text-sm text-gb-muted">{event.notes}</p>}
          {feedback && <p className="mt-4 text-sm text-gb-pearl">{feedback}</p>}

          <div className="mt-10 space-y-6">
            {event.sessions.map((session) => {
              const lengthLabel = formatSessionLength(session.durationMinutes, session.lapCount)
              return (
              <section key={session.id} className="overflow-hidden rounded-[14px] bg-gb-surface">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gb-border px-5 py-4">
                  <div>
                    <h2 className="text-[24px] font-medium leading-[1.29] tracking-[-0.01em] text-gb-paper">
                      {formatSessionType(session.type)}
                    </h2>
                    <p className="mt-1 text-xs text-gb-stone">
                      {new Date(session.startsAt).toLocaleString()}
                      {lengthLabel ? ` · ${lengthLabel}` : ''}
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
                    <table className="w-full min-w-[560px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-gb-border bg-gb-elevated text-[13px] text-gb-stone">
                          <th className="px-5 py-2.5 font-medium">Pos</th>
                          <th className="px-5 py-2.5 font-medium">Driver</th>
                          <th className="px-5 py-2.5 font-medium">Pts</th>
                          <th className="px-5 py-2.5 font-medium">Fastest</th>
                          <th className="px-5 py-2.5 font-medium">Interval</th>
                        </tr>
                      </thead>
                      <tbody>
                        {session.results.map((row) => (
                          <tr key={row.id} className="border-b border-gb-border/80">
                            <td className="px-5 py-3 text-lg font-medium text-gb-paper">
                              {row.position}
                            </td>
                            <td className="px-5 py-3">
                              <DriverIdentity
                                name={row.displayName}
                                imageUrl={row.avatarUrl}
                                nationality={row.nationality}
                              />
                            </td>
                            <td className="px-5 py-3 tabular-nums text-gb-muted">
                              {pointsForPosition(row.position)}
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
                      Assign a driver to each finishing place. Empty places are skipped.
                    </p>
                    <div className="overflow-x-auto">
                      <div className="min-w-[640px] space-y-2">
                        <div className="grid grid-cols-[3.5rem_minmax(0,1fr)_4rem_8rem_8rem_auto] gap-2 text-[13px] text-gb-muted">
                          <span>Pos</span>
                          <span>Driver</span>
                          <span>Pts</span>
                          <span>Fastest</span>
                          <span>Interval</span>
                          <span />
                        </div>
                        {draft.map((row, index) => (
                          <div
                            key={row.position}
                            className="grid grid-cols-[3.5rem_minmax(0,1fr)_4rem_8rem_8rem_auto] items-center gap-2"
                          >
                            <span className="text-lg font-medium tabular-nums text-gb-paper">
                              P{row.position}
                            </span>
                            <select
                              className="input-field"
                              value={row.leagueMemberId ?? ''}
                              onChange={(e) =>
                                updateDraft(index, {
                                  leagueMemberId: e.target.value
                                    ? Number(e.target.value)
                                    : null,
                                })
                              }
                            >
                              <option value="">—</option>
                              {availableDriversForRow(index).map((d) => (
                                <option key={d.id} value={d.id}>
                                  {d.displayName}
                                </option>
                              ))}
                            </select>
                            <span className="tabular-nums text-gb-muted">
                              {pointsForPosition(row.position)}
                            </span>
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
                            <button
                              type="button"
                              className="text-sm text-gb-muted hover:text-gb-pearl"
                              onClick={() => removePlaceRow(index)}
                              disabled={draft.length <= 1}
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    <button type="button" className="btn-secondary px-3 py-1.5" onClick={addPlaceRow}>
                      Add place
                    </button>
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
              )
            })}
          </div>
        </>
      )}
    </PageShell>
  )
}
