import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { EditableModule } from '../ui/EditableModule'
import { useToast } from '../ui/Toast'
import { useConfirm } from '../ui/ConfirmDialog'
import { ApiError } from '../../services/apiClient'
import {
  addSession,
  createEvent,
  deleteEvent,
  deleteSession,
  updateEvent,
  updateSession,
  type EventDetail,
  type Season,
  type SessionInfo,
} from '../../services/eventService'
import {
  SESSION_TYPES,
  formatSessionTime,
  formatSessionType,
  toApiDateTime,
  toInputDateTime,
} from './leagueConstants'
import { TrackPicker } from './TrackPicker'

interface EventsModuleProps {
  season: Season
  events: EventDetail[]
  canEdit: boolean
  reload: () => Promise<void> | void
  leagueType?: string
}

export function EventsModule({ season, events, canEdit, reload, leagueType }: EventsModuleProps) {
  const { toast } = useToast()

  const [name, setName] = useState('')
  const [trackName, setTrackName] = useState('')
  const [includePractice, setIncludePractice] = useState(true)
  const [includeQuali, setIncludeQuali] = useState(true)
  const [includeRace, setIncludeRace] = useState(true)
  const [practiceAt, setPracticeAt] = useState('')
  const [qualiAt, setQualiAt] = useState('')
  const [raceAt, setRaceAt] = useState('')
  const [creating, setCreating] = useState(false)

  async function handleCreateEvent(e: FormEvent) {
    e.preventDefault()
    const sessions: { type: string; startsAt: string }[] = []
    if (includePractice && practiceAt) sessions.push({ type: 'PRACTICE', startsAt: toApiDateTime(practiceAt) })
    if (includeQuali && qualiAt) sessions.push({ type: 'QUALIFYING', startsAt: toApiDateTime(qualiAt) })
    if (includeRace && raceAt) sessions.push({ type: 'RACE', startsAt: toApiDateTime(raceAt) })
    if (sessions.length === 0) {
      toast('Add at least one session with a date and time.', 'error')
      return
    }
    setCreating(true)
    try {
      await createEvent(season.id, { name, trackName, sessions })
      setName('')
      setTrackName('')
      setPracticeAt('')
      setQualiAt('')
      setRaceAt('')
      toast('Event created.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not create event.', 'error')
    } finally {
      setCreating(false)
    }
  }

  return (
    <EditableModule label="Season" title={season.name} canEdit={canEdit}>
      {(editing) => (
        <div className="space-y-4">
          {events.length === 0 ? (
            <p className="text-sm text-gb-muted">No events in this season yet.</p>
          ) : editing ? (
            <div className="space-y-4">
              {events.map((ev) => (
                <EventRow key={ev.id} event={ev} reload={reload} leagueType={leagueType} />
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-gb-border border border-gb-border">
              {events.map((ev) => (
                <li key={ev.id}>
                  <Link
                    to={`/events/${ev.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-gb-elevated"
                  >
                    <div>
                      <p className="font-medium text-gb-text">{ev.name}</p>
                      <p className="text-xs text-gb-muted">
                        {ev.trackName}
                        {ev.trackLocation ? ` · ${ev.trackLocation}` : ''}
                      </p>
                    </div>
                    <span className="font-display text-xs font-semibold uppercase tracking-wider text-gb-accent">
                      {ev.sessions.length} session{ev.sessions.length === 1 ? '' : 's'}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {editing && (
            <form
              onSubmit={handleCreateEvent}
              className="space-y-3 border-t border-gb-border pt-4"
            >
              <p className="section-label">Add event</p>
              <input
                className="input-field"
                placeholder="Event name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <div>
                <label className="mb-1.5 block text-xs text-gb-muted">Track</label>
                <TrackPicker
                  value={trackName}
                  onChange={setTrackName}
                  platform={leagueType}
                  required
                />
              </div>
              <div className="space-y-2 text-sm text-gb-muted">
                <label className="flex flex-wrap items-center gap-3">
                  <input
                    type="checkbox"
                    checked={includePractice}
                    onChange={(e) => setIncludePractice(e.target.checked)}
                  />
                  Practice
                  <input
                    type="datetime-local"
                    className="input-field max-w-xs"
                    value={practiceAt}
                    onChange={(e) => setPracticeAt(e.target.value)}
                    disabled={!includePractice}
                  />
                </label>
                <label className="flex flex-wrap items-center gap-3">
                  <input
                    type="checkbox"
                    checked={includeQuali}
                    onChange={(e) => setIncludeQuali(e.target.checked)}
                  />
                  Qualifying
                  <input
                    type="datetime-local"
                    className="input-field max-w-xs"
                    value={qualiAt}
                    onChange={(e) => setQualiAt(e.target.value)}
                    disabled={!includeQuali}
                  />
                </label>
                <label className="flex flex-wrap items-center gap-3">
                  <input
                    type="checkbox"
                    checked={includeRace}
                    onChange={(e) => setIncludeRace(e.target.checked)}
                  />
                  Race
                  <input
                    type="datetime-local"
                    className="input-field max-w-xs"
                    value={raceAt}
                    onChange={(e) => setRaceAt(e.target.value)}
                    disabled={!includeRace}
                  />
                </label>
              </div>
              <button type="submit" disabled={creating} className="btn-primary disabled:opacity-50">
                Add event
              </button>
            </form>
          )}
        </div>
      )}
    </EditableModule>
  )
}

interface EventRowProps {
  event: EventDetail
  reload: () => Promise<void> | void
}

function EventRow({ event, reload, leagueType }: EventRowProps & { leagueType?: string }) {
  const { toast } = useToast()
  const confirm = useConfirm()
  const [name, setName] = useState(event.name)
  const [trackName, setTrackName] = useState(event.trackName)
  const [saving, setSaving] = useState(false)

  const dirty = name.trim() !== event.name || trackName.trim() !== event.trackName

  async function handleSave() {
    setSaving(true)
    try {
      await updateEvent(event.id, { name: name.trim(), trackName: trackName.trim() })
      toast('Event updated.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not update event.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    const ok = await confirm({
      title: 'Delete event?',
      message: `"${event.name}" and all of its sessions and results will be permanently deleted.`,
      confirmLabel: 'Delete event',
      destructive: true,
    })
    if (!ok) return
    try {
      await deleteEvent(event.id)
      toast('Event deleted.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not delete event.', 'error')
    }
  }

  return (
    <div className="rounded-sm border border-gb-border p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs text-gb-muted">Event name</label>
          <input
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs text-gb-muted">Track</label>
          <TrackPicker value={trackName} onChange={setTrackName} platform={leagueType} required />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-primary px-3 py-1.5 disabled:opacity-40"
          onClick={handleSave}
          disabled={!dirty || saving || !name.trim() || !trackName.trim()}
        >
          Save event
        </button>
        <Link to={`/events/${event.id}`} className="btn-secondary px-3 py-1.5">
          Results
        </Link>
        <button type="button" className="btn-danger-outline" onClick={handleDelete}>
          Delete event
        </button>
      </div>

      <div className="mt-4 border-t border-gb-border pt-3">
        <p className="section-label mb-2">Sessions</p>
        <div className="space-y-2">
          {event.sessions.map((session) => (
            <SessionRow key={session.id} session={session} reload={reload} />
          ))}
          {event.sessions.length === 0 && (
            <p className="text-sm text-gb-muted">No sessions.</p>
          )}
        </div>
        <AddSessionForm eventId={event.id} reload={reload} />
      </div>
    </div>
  )
}

interface SessionRowProps {
  session: SessionInfo
  reload: () => Promise<void> | void
}

function SessionRow({ session, reload }: SessionRowProps) {
  const { toast } = useToast()
  const confirm = useConfirm()
  const [type, setType] = useState(session.type)
  const [startsAt, setStartsAt] = useState(toInputDateTime(session.startsAt))
  const [saving, setSaving] = useState(false)

  const dirty = type !== session.type || startsAt !== toInputDateTime(session.startsAt)

  async function handleSave() {
    if (!startsAt) {
      toast('Set a date and time for the session.', 'error')
      return
    }
    setSaving(true)
    try {
      await updateSession(session.id, { type, startsAt: toApiDateTime(startsAt) })
      toast('Session updated.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not update session.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    const ok = await confirm({
      title: 'Delete session?',
      message: `The ${formatSessionType(session.type)} session${session.hasResults ? ' and its results' : ''} will be permanently deleted.`,
      confirmLabel: 'Delete session',
      destructive: true,
    })
    if (!ok) return
    try {
      await deleteSession(session.id)
      toast('Session deleted.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not delete session.', 'error')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        className="input-field max-w-[10rem]"
        value={type}
        onChange={(e) => setType(e.target.value)}
      >
        {SESSION_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        className="input-field max-w-[14rem]"
        value={startsAt}
        onChange={(e) => setStartsAt(e.target.value)}
      />
      {session.hasResults && (
        <span className="text-xs text-gb-accent" title={formatSessionTime(session.startsAt)}>
          results
        </span>
      )}
      <button
        type="button"
        className="btn-primary px-3 py-1.5 disabled:opacity-40"
        onClick={handleSave}
        disabled={!dirty || saving}
      >
        Save
      </button>
      <button type="button" className="btn-danger-outline" onClick={handleDelete}>
        Delete
      </button>
    </div>
  )
}

interface AddSessionFormProps {
  eventId: number
  reload: () => Promise<void> | void
}

function AddSessionForm({ eventId, reload }: AddSessionFormProps) {
  const { toast } = useToast()
  const [type, setType] = useState(SESSION_TYPES[0].value)
  const [startsAt, setStartsAt] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    if (!startsAt) {
      toast('Set a date and time for the session.', 'error')
      return
    }
    setSaving(true)
    try {
      await addSession(eventId, { type, startsAt: toApiDateTime(startsAt) })
      setStartsAt('')
      toast('Session added.', 'success')
      await reload()
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Could not add session.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleAdd} className="mt-3 flex flex-wrap items-center gap-2">
      <select
        className="input-field max-w-[10rem]"
        value={type}
        onChange={(e) => setType(e.target.value)}
      >
        {SESSION_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        className="input-field max-w-[14rem]"
        value={startsAt}
        onChange={(e) => setStartsAt(e.target.value)}
      />
      <button type="submit" disabled={saving} className="btn-secondary px-3 py-1.5 disabled:opacity-50">
        Add session
      </button>
    </form>
  )
}
